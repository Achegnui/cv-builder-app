import { supabase } from "@/lib/supabase";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { extractedCvSchema, type ExtractedCv } from "./types";

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function extractCv(file: {
  name?: string;
  size?: number;
  uri?: string;
  mimeType?: string;
}): Promise<ExtractedCv> {
  if (!file.uri) throw new Error("no_file");
  if (file.size && file.size > MAX_FILE_SIZE) throw new Error("too_large");

  // Camera photos may come without a name or type, so don't assume PDF
  const name = file.name || file.uri.split("/").pop() || "cv";
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const type = file.mimeType || TYPES[ext];
  if (!type) throw new Error("bad_type");

  const formData = new FormData();
  formData.append("file", { uri: file.uri, name, type } as any);

  const { data, error } = await supabase.functions.invoke("extract-cv", {
    body: formData,
  });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null);
      throw new Error(body?.error ?? "failed");
    }
    if (__DEV__) {
      console.log(error.name, error.context?.name, error.context?.message);
    }
    throw new Error("network");
  }

  if (!data?.ok) throw new Error(data?.error ?? "failed");

  const parsed = extractedCvSchema.safeParse(data.data);
  if (!parsed.success) throw new Error("failed");
  return parsed.data;
}
