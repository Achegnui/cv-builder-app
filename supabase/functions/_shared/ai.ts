// @ts-nocheck
export type AiProvider = "claude" | "gemini"

export type AiSelection = {
  provider: AiProvider
  apiKey: string
}

export class AiError extends Error {
  constructor(
    public readonly code: "config" | "busy" | "failed" | "refused" | "truncated" | "timeout",
  ) {
    super(code)
  }
}

const toGeminiSchema = (schema: Record<string, unknown>): Record<string, unknown> => {
  const convert = (value: Record<string, unknown>): Record<string, unknown> => {
    const result: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value)) {
      if (key === "additionalProperties") continue
      if (key === "type" && typeof child === "string") {
        result[key] = child === "integer"
          ? "INTEGER"
          : child === "number"
            ? "NUMBER"
            : child === "boolean"
              ? "BOOLEAN"
              : child === "array"
                ? "ARRAY"
                : child === "object"
                  ? "OBJECT"
                  : "STRING"
      } else if (key === "properties" && child && typeof child === "object") {
        const properties: Record<string, unknown> = {}
        for (const [name, property] of Object.entries(child as Record<string, unknown>)) {
          properties[name] = convert(property as Record<string, unknown>)
        }
        result[key] = properties
      } else if (key === "items" && child && typeof child === "object") {
        result[key] = convert(child as Record<string, unknown>)
      } else if (key === "enum" && Array.isArray(child)) {
        result[key] = child
      } else if (key === "required" && Array.isArray(child)) {
        result[key] = child
      } else if (key === "description" && typeof child === "string") {
        result[key] = child
      }
    }
    return result
  }
  return convert(schema)
}

export async function selectAiProvider(
  db: { from: (table: string) => any },
  userId: string,
): Promise<AiSelection> {
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY")?.trim() ?? ""
  if (anthropicKey) {
    const { data, error } = await db
      .from("entitlements")
      .select("id")
      .eq("user_id", userId)
      .gt("expires_at", new Date().toISOString())
      .limit(1)
    if (!error && data?.length) {
      return {
        provider: "claude",
        apiKey: anthropicKey,
      }
    }
  }

  const geminiKey = Deno.env.get("GEMINI_API_KEY")?.trim() ?? ""
  if (!geminiKey) throw new AiError("config")
  return { provider: "gemini", apiKey: geminiKey }
}

type GenerateJsonOptions = {
  selection: AiSelection
  system: string
  userText: string
  schema: Record<string, unknown>
  timeoutMs: number
  claudeContent?: unknown[]
  geminiInlineData?: { mimeType: string; data: string }[]
}

export async function generateJson(options: GenerateJsonOptions): Promise<Record<string, unknown>> {
  if (options.selection.provider === "claude") {
    return callClaude(options)
  }
  return callGemini(options)
}

async function callClaude(options: GenerateJsonOptions): Promise<Record<string, unknown>> {
  const model = Deno.env.get("ANTHROPIC_MODEL")?.trim() || "claude-haiku-5-5"
  const content = options.claudeContent ?? [{ type: "text", text: options.userText }]
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": options.selection.apiKey,
        "anthropic-version": "2023-06-01",
      },
      signal: AbortSignal.timeout(options.timeoutMs),
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        system: options.system,
        messages: [{ role: "user", content }],
        thinking: { type: "disabled" },
        output_config: {
          format: {
            type: "json_schema",
            schema: options.schema,
          },
        },
      }),
    })
    if (!res.ok) {
      console.error("ai_status", res.status)
      if (res.status === 429) throw new AiError("busy")
      throw new AiError("failed")
    }
    const body = await res.json()
    if (body.stop_reason === "refusal") throw new AiError("refused")
    if (body.stop_reason === "max_tokens" || body.stop_reason === "model_context_window_exceeded") {
      throw new AiError("truncated")
    }
    const text = Array.isArray(body.content)
      ? body.content
        .filter((block: { type?: string }) => block.type === "text")
        .map((block: { text?: string }) => block.text ?? "")
        .join("")
      : ""
    if (!text.trim()) throw new AiError("failed")
    return JSON.parse(text)
  } catch (error) {
    if (error instanceof AiError) throw error
    throw new AiError("timeout")
  }
}

async function callGemini(options: GenerateJsonOptions): Promise<Record<string, unknown>> {
  const model = Deno.env.get("GEMINI_MODEL")?.trim() || "gemini-3.5-flash-lite"
  const parts: Record<string, unknown>[] = []
  for (const inline of options.geminiInlineData ?? []) {
    parts.push({ inlineData: { mimeType: inline.mimeType, data: inline.data } })
  }
  parts.push({ text: options.userText })
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": options.selection.apiKey,
        },
        signal: AbortSignal.timeout(options.timeoutMs),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: options.system }] },
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: toGeminiSchema(options.schema),
          },
        }),
      },
    )
    if (!res.ok) {
      console.error("ai_status", res.status)
      if (res.status === 429) throw new AiError("busy")
      throw new AiError("failed")
    }
    const body = await res.json()
    const candidate = body.candidates?.[0]
    if (candidate?.finishReason && ["MAX_TOKENS", "SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII"].includes(candidate.finishReason)) {
      throw new AiError(candidate.finishReason === "MAX_TOKENS" ? "truncated" : "refused")
    }
    const text = (candidate?.content?.parts ?? [])
      .filter((part: { thought?: boolean }) => !part.thought)
      .map((part: { text?: string }) => part.text ?? "")
      .join("")
    if (!text.trim()) throw new AiError("failed")
    return JSON.parse(text)
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof SyntaxError) throw new AiError("failed")
    throw new AiError("timeout")
  }
}
