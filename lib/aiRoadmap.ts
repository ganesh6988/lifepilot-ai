export async function generateAIRoadmap(goal: string) {

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",

    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      model: "meta-llama/llama-3-8b-instruct",

      messages: [
        {
          role: "user",
          content: `Create a 6 month roadmap to become a ${goal}. 
          
Include:
- monthly topics
- projects
- tools to learn`
        }
      ]
    })
  });

  const data = await response.json();

  console.log("AI RESPONSE:", data);

  if (!data.choices) {
    return "AI roadmap generation failed.";
  }

  return data.choices[0].message.content;
}