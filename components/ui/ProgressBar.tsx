export default function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-full bg-white/10 rounded-full h-2 mt-3">
      <div
        className="bg-blue-500 h-2 rounded-full transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}