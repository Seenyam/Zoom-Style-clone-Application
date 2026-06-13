export const Loader = ({ label = "Loading" }) => (
  <div className="grid min-h-screen place-items-center bg-mist px-4">
    <div className="flex items-center gap-3 rounded-md bg-white px-5 py-4 shadow-soft">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-ocean" />
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </div>
  </div>
);
