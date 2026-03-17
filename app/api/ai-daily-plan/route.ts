import { NextResponse } from "next/server";

export async function POST(req: Request) {

  try {

    const { goal, hours } = await req.json();

    const prompt = `
Create a Day 1 study plan.

Goal: ${goal}

Daily study time: ${hours} hours.

Include:

1. Topic to learn
2. Coding practice
3. Mini project
4. Revision task

Also suggest coding practice problems from:

LeetCode
HackerRank
CodeChef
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

    const plan =
      data?.choices?.[0]?.message?.content ||
      "AI study plan unavailable.";

    return NextResponse.json({ plan });

  } catch (error) {

    console.error(error);

    return NextResponse.json({
      plan: "AI study plan unavailable."
    });

  }

}