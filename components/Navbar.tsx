export default function Navbar() {
  return (
    <nav className="w-full flex justify-between items-center px-10 py-4 bg-black text-white border-b border-gray-800">
      
      <h1 className="text-xl font-bold text-blue-500">
        LifePilot AI
      </h1>

      <div className="space-x-6 text-gray-300">
        <a href="#">Features</a>
        <a href="#">Roadmap</a>
        <a href="#">Dashboard</a>
        <a href="#">Login</a>
      </div>

    </nav>
  );
}