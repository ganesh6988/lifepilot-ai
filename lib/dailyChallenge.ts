export function getDailyChallenge(topic: string) {

  const challenges: any = {

    variables: {
      topic: "Variables",
      difficulty: "Easy",
      platform: "HackerRank",
      link: "https://www.hackerrank.com/domains/tutorials/10-days-of-python"
    },

    arrays: {
      topic: "Arrays",
      difficulty: "Easy",
      platform: "LeetCode",
      link: "https://leetcode.com/problemset/array/"
    },

    loops: {
      topic: "Loops",
      difficulty: "Easy",
      platform: "GeeksforGeeks",
      link: "https://www.geeksforgeeks.org/loops-in-programming/"
    }

  };

  const key = topic.toLowerCase();

  return challenges[key] || {
    topic: "General Practice",
    difficulty: "Easy",
    platform: "LeetCode",
    link: "https://leetcode.com/problemset/"
  };

}