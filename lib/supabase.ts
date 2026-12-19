import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeProgress, type Progress } from "./progress";

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function loadRemoteProgress(
  deviceId: string,
  levelCount: number,
): Promise<Progress | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from("player_progress")
    .select("unlocked, completed")
    .eq("device_id", deviceId)
    .maybeSingle();
  if (error || !data) return null;
  return normalizeProgress(data, levelCount);
}

export async function saveRemoteProgress(deviceId: string, progress: Progress): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from("player_progress").upsert({
    device_id: deviceId,
    unlocked: progress.unlocked,
    completed: progress.completed,
    updated_at: new Date().toISOString(),
  });
  return !error;
}
