import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {

  try {

    const { goal, timeline, user_id } = await req.json();

    const totalDays = timeline * 30;

    const prompt = `
You are designing a COMPLETE programming learning roadmap.

Goal: ${goal}

Timeline: ${timeline} months
Total Days: ${totalDays}

Create a sequential DAY-BY-DAY curriculum.

Rules:

- Each day must contain ONE clear topic
- Topics must progress logically from beginner → advanced
- DO NOT repeat topics
- First 20 days must focus on fundamentals
- Later days can introduce projects and advanced ideas
- Final days should contain real-world projects
- Generate EXACTLY ${totalDays} days

Return ONLY valid JSON.

Example format:

[
 { "day":1, "topic":"What is Programming?" },
 { "day":2, "topic":"Installing Python and Setup" },
 { "day":3, "topic":"Variables in Python" }
]
`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3-8b-instruct",
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content:
                "You are an API that returns JSON only. Do not include explanations or markdown."
            },
            {
              role: "user",
              content: prompt
            }
          ]
        })
      }
    );

    const data = await response.json();

    let text = data?.choices?.[0]?.message?.content || "";

    /* ---------- CLEAN MARKDOWN ---------- */

    text = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    /* ---------- EXTRACT JSON ---------- */

    const jsonMatch = text.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      throw new Error("AI did not return valid JSON");
    }

    const plan = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(plan)) {
      throw new Error("Invalid curriculum format");
    }

    /* ---------- SAFETY CHECK ---------- */

    if (plan.length !== totalDays) {
      console.warn("AI returned incorrect number of days:", plan.length);
    }

    /* ---------- REMOVE OLD PLAN ---------- */

    await supabase
      .from("study_sessions")
      .delete()
      .eq("user_id", user_id);

    /* ---------- CREATE ROWS ---------- */

    const rows = plan.map((item: any) => ({
      user_id: user_id,
      day: item.day,
      month: Math.ceil(item.day / 30),
      topic: item.topic,
      concept: null,
      explanation: null,
      example: null,
      exercises: null,
      project: null,
      resources: null,
      completed: false
    }));

    /* ---------- INSERT INTO DATABASE ---------- */

    const { error } = await supabase
      .from("study_sessions")
      .insert(rows);

    if (error) {
      console.error("Supabase insert error:", error);
      throw error;
    }

    return NextResponse.json({
      success: true
    });

  } catch (error) {

    console.error("Study plan generation error:", error);

    return NextResponse.json({
      success: false,
      error: "Failed to generate study plan"
    });

  }

}