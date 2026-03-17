import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {

  const { user_id } = await req.json();

  const today = new Date().toISOString().split("T")[0];

  const { data } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", user_id)
    .single();

  if (!data) {

    await supabase.from("streaks").insert([
      {
        user_id,
        last_activity: today,
        streak_count: 1
      }
    ]);

    return NextResponse.json({ streak: 1 });

  }

  const last = new Date(data.last_activity);
  const now = new Date(today);

  const diff =
    (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);

  let newStreak = data.streak_count;

  if (diff === 1) newStreak += 1;
  if (diff > 1) newStreak = 1;

  await supabase
    .from("streaks")
    .update({
      streak_count: newStreak,
      last_activity: today
    })
    .eq("user_id", user_id);

  return NextResponse.json({ streak: newStreak });

}