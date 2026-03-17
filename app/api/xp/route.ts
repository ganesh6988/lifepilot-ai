import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {

  const { user_id, xp } = await req.json();

  const { data } = await supabase
    .from("user_stats")
    .select("*")
    .eq("user_id", user_id)
    .single();

  const newXP = (data?.xp || 0) + xp;

  const level = Math.floor(newXP / 100) + 1;

  await supabase
    .from("user_stats")
    .upsert({
      user_id,
      xp: newXP,
      level
    });

  return NextResponse.json({
    xp: newXP,
    level
  });

}