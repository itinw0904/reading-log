import { supabase } from "./supabase";
import { sanitizeBooks } from "../utils/backup";
import type { LibraryBook } from "../types/book";

/** 讀者開啟專屬網址時，取得這個代號底下「標成公開」的書。 */
export async function fetchPublicLibrary(slug: string): Promise<LibraryBook[]> {
  if (!supabase) throw new Error("尚未設定雲端服務");
  const { data, error } = await supabase.rpc("get_public_library", { p_slug: slug });
  if (error) throw new Error("讀取失敗，請稍後再試");
  return sanitizeBooks(Array.isArray(data) ? (data as unknown[]) : []);
}

export async function fetchOwnSlug(userId: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("profiles").select("slug").eq("user_id", userId).maybeSingle();
  return (data?.slug as string | undefined) ?? null;
}

/** 設定或修改自己的代號。代號已被別人用走時回傳 "taken"。 */
export async function saveOwnSlug(userId: string, slug: string): Promise<"ok" | "taken" | "error"> {
  if (!supabase) return "error";
  const { error } = await supabase.from("profiles").upsert({ user_id: userId, slug }, { onConflict: "user_id" });
  if (!error) return "ok";
  return error.code === "23505" ? "taken" : "error";
}
