export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
      
      <h1 className="text-5xl font-bold mb-6">
        LifePilot AI
      </h1>

      <p className="text-xl text-gray-400 text-center max-w-xl mb-10">
        Your AI powered learning roadmap to master programming and build your career.
      </p>

      <button className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-500">
        Start Learning
      </button>

    </main>
  );
}