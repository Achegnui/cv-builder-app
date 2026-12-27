import { supabase } from "@/lib/supabase";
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

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("Unauthorized");

  const body = await new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/extract-cv`,
    );
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!);
    xhr.timeout = 90000;
    xhr.onload = () => {
      if (__DEV__) console.log("extract status", xhr.status);
      try {
        resolve(JSON.parse(xhr.responseText));
      } catch {
        reject(new Error("failed"));
      }
    };
    xhr.onerror = xhr.ontimeout = () => reject(new Error("network"));
    xhr.send(formData);
  });

  if (!body?.ok) throw new Error(body?.error ?? "failed");
  const parsed = extractedCvSchema.safeParse(body.data);
  if (!parsed.success) throw new Error("failed");
  return parsed.data;
}
