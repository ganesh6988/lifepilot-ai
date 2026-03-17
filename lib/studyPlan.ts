export function generateStudyPlan(goal: string) {

  return [

    {
      day: 1,
      topic: "Introduction & Setup",
      learn: [
        "Install development tools",
        "Understand fundamentals",
        "Watch beginner tutorials"
      ],
      project: "Create your first practice project"
    },

    {
      day: 2,
      topic: "Core Concepts",
      learn: [
        "Study main concepts",
        "Practice coding exercises",
        "Review documentation"
      ],
      project: "Build a small feature"
    },

    {
      day: 3,
      topic: "Practice Problems",
      learn: [
        "Solve coding challenges",
        "Understand problem solving",
        "Improve debugging skills"
      ],
      project: "Create a mini application"
    }

  ];
}