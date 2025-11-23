import { createServerClientInstance } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/client";

export async function uploadProductImage(file: File, path: string) {
  const supabase = typeof window === "undefined" ? createServerClientInstance() : createClient();
  const { data, error } = await supabase.storage
    .from("product-images")
    .upload(path, file, {
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("product-images").getPublicUrl(data.path);

  return publicUrl;
}
