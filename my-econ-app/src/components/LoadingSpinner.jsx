export default function LoadingSpinner({ message = "Fetching today's economic news…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative h-14 w-14 mb-5">
        <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
        <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-transparent animate-spin" />
      </div>
      <p className="text-slate-600 font-medium">{message}</p>
      <p className="text-slate-400 text-sm mt-1">Claude is searching the web — this takes ~20s</p>
    </div>
  );
}
