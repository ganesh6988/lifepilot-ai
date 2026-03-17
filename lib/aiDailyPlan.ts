export async function generateAIDailyPlan(goal: string, hours: number) {

  const prompt = `
Create a daily study plan for someone learning ${goal}.
They have ${hours} hours today.

Include:
1. One concept to learn
2. One coding practice
3. One mini project
4. One revision task

Keep it simple.
`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "LifePilot"
    },
    body: JSON.stringify({
      model: "mistralai/mistral-7b-instruct",
      messages: [
        { role: "user", content: prompt }
      ]
    })
  });

  const data = await response.json();

  return data.choices[0].message.content;
}