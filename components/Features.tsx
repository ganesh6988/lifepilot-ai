export default function Features() {
  return (
    <section className="bg-black text-white py-20 px-10">

      <h2 className="text-4xl font-bold text-center mb-16">
        Platform Features
      </h2>

      <div className="grid md:grid-cols-3 gap-10">

        <div className="p-6 bg-gray-900 rounded-xl">
          <h3 className="text-xl font-bold mb-3">AI Learning Roadmap</h3>
          <p className="text-gray-400">
            Get a personalized roadmap from beginner to advanced.
          </p>
        </div>

        <div className="p-6 bg-gray-900 rounded-xl">
          <h3 className="text-xl font-bold mb-3">Daily Study Plan</h3>
          <p className="text-gray-400">
            Structured daily tasks to keep your progress consistent.
          </p>
        </div>

        <div className="p-6 bg-gray-900 rounded-xl">
          <h3 className="text-xl font-bold mb-3">Coding Practice</h3>
          <p className="text-gray-400">
            Practice problems from LeetCode, GFG, and CodeChef.
          </p>
        </div>

      </div>

    </section>
  );
}