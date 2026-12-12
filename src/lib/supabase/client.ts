import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Browser client (Client Components). Uses the publishable key; access is governed by RLS. */
export const createClient = () => createBrowserClient(supabaseUrl, supabaseKey);
