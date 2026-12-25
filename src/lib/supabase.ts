import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** 沒有設定環境變數時為 null，App 仍可只用本機儲存運作。 */
export const supabase = url && key ? createClient(url, key) : null;
