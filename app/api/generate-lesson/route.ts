export const runtime = "nodejs";

import { NextResponse } from "next/server";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

export async function POST(req: Request) {

  try {

    const { topic } = await req.json();

    const prompt = `
You are a world-class programming teacher.

Teach the concept so clearly that a beginner fully understands it.

Topic: ${topic}

The student:
- is completely new
- needs simple explanations
- must remember the concept forever

Explain using structured teaching.

Return ONLY JSON.

Format:

{
 "concept":"short simple definition",

 "simple_idea":"explain the idea in very simple terms",

 "why_it_exists":"why programmers use this concept",

 "real_world_example":"analogy from real life",

 "step_by_step":"step-by-step explanation",

 "example":"simple working code example",

 "common_mistakes":"3 beginner mistakes separated by new lines",

 "practice":"5 practice exercises separated by new lines",

 "project":"small project idea",

 "resources":[
  {"title":"","platform":"","link":""},
  {"title":"","platform":"","link":""}
 ]
}

Rules:

- explanations must be beginner friendly
- use simple language
- use real-world analogies
- avoid complex terms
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
          model: "anthropic/claude-3-haiku",
          temperature: 0.3,
          messages: [
            {
              role: "system",
              content: "Return ONLY JSON. No text outside JSON."
            },
            {
              role: "user",
              content: prompt
            }
          ]
        })
      }
    );

    if (!response.ok) {

      const errorText = await response.text();
      console.log("OpenRouter error:", errorText);

      throw new Error("OpenRouter request failed");

    }

    const data = await response.json();

    let text = data?.choices?.[0]?.message?.content || "";

    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error("AI returned invalid JSON");
    }

    const lesson = JSON.parse(jsonMatch[0]);

    const safeLesson = {
      concept: lesson.concept || topic,
      explanation: lesson.explanation || "Explanation unavailable.",
      example: lesson.example || "",
      practice: lesson.practice || "",
      project: lesson.project || "",
      resources: Array.isArray(lesson.resources) ? lesson.resources : []
    };

    return NextResponse.json(safeLesson);

  } catch (error) {

    console.error("Lesson generation error:", error);

    return NextResponse.json({
      concept: "Lesson generation failed",
      explanation:
        "The AI lesson could not be generated right now. Please click the day again.",
      example: "",
      practice: "",
      project: "",
      resources: []
    });

  }

}