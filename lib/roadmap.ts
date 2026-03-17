import { roadmapData } from "./roadmapData";

export function generateRoadmap(goal: string) {

  const key = goal.toLowerCase();

  if (roadmapData[key]) {
    return roadmapData[key];
  }

  return [
    "Month 1 – Fundamentals",
    "Month 2 – Core Concepts",
    "Month 3 – Practice Projects",
    "Month 4 – Advanced Topics",
    "Month 5 – Real-World Practice",
    "Month 6 – Job Preparation"
  ];
}