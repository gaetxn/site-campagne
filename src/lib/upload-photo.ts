import { supabase } from "./supabase";

export async function uploadPhoto(file: File, pathPrefix: string): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from("photos").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("photos").getPublicUrl(path);
  return data.publicUrl;
}
