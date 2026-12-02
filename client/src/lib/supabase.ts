import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const maxDocumentSizeBytes = 5 * 1024 * 1024;
const allowedDocumentTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export async function uploadDocument(file: File, folder: string) {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your client .env file and create a public 'documents' bucket."
    );
  }

  if (!allowedDocumentTypes.has(file.type)) {
    throw new Error("Upload a JPG, PNG, or WebP image.");
  }

  if (file.size > maxDocumentSizeBytes) {
    throw new Error("Each verification image must be 5 MB or smaller.");
  }

  const safeName = file.name
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-");
  const uniqueSuffix = Math.random().toString(36).slice(2, 12);
  const path = `${folder}/${Date.now()}-${uniqueSuffix}-${safeName || "image"}`;

  const { data, error } = await supabase.storage
    .from("documents")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error || !data?.path) {
    throw new Error(error?.message || "Could not upload the document.");
  }

  return supabase.storage.from("documents").getPublicUrl(data.path).data.publicUrl;
}
