export default function ConceptTag({ concept, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-all duration-150 ${
        isActive
          ? 'bg-slate-800 text-white shadow-sm'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
      }`}
    >
      <span>{concept.tag}</span>
      <span className={`text-xs transition-transform duration-150 ${isActive ? 'rotate-180' : ''}`}>
        ▾
      </span>
    </button>
  );
}
