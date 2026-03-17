import { NextResponse } from "next/server";

export async function POST(req: Request) {

  try {

    const { goal, hours, timeline } = await req.json();

    const prompt = `
Create a learning roadmap.

Goal: ${goal}

Daily study time: ${hours} hours
Timeline: ${timeline} months

Break the roadmap month-by-month.

For each month include:
- topics to learn
- skills to practice
- small project idea

Keep it simple and clear.
`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "LifePilot"
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3-8b-instruct",
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    const data = await response.json();

    const roadmap =
      data?.choices?.[0]?.message?.content ||
      "AI roadmap unavailable.";

    return NextResponse.json({ roadmap });

  } catch (error) {

    console.error(error);

    return NextResponse.json({
      roadmap: "AI roadmap generation failed."
    });

  }

}