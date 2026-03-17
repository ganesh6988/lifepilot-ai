import { NextResponse } from "next/server";

export async function POST(req: Request) {

  try {

    const { message, goal, topic } = await req.json();

    const prompt = `
You are an expert programming mentor helping a student learn.

Student learning goal: ${goal}

Current topic they are studying: ${topic}

The student asked:

${message}

Your job:

1. Explain clearly like a teacher
2. Use simple examples
3. Show small code snippets
4. Give one small practice task

Keep explanations beginner friendly.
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

    const reply =
      data?.choices?.[0]?.message?.content ||
      "AI mentor could not respond.";

    return NextResponse.json({ reply });

  } catch (error) {

    console.error(error);

    return NextResponse.json({
      reply: "AI mentor failed."
    });

  }

}