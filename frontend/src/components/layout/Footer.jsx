import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="container-page flex flex-col gap-4 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
      <p>© 2026 MeetWave. MIT licensed.</p>
      <div className="flex gap-4">
        <Link className="hover:text-slate-900" to="/dashboard">
          Dashboard
        </Link>
        <Link className="hover:text-slate-900" to="/create">
          Create Meeting
        </Link>
        <Link className="hover:text-slate-900" to="/join">
          Join Meeting
        </Link>
      </div>
    </div>
  </footer>
);
