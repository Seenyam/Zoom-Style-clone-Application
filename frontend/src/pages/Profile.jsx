import { Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { initials } from "../utils/meeting.js";

export const Profile = () => {
  const { user } = useAuth();

  return (
    <section className="container-page py-10">
      <div className="max-w-2xl rounded-lg bg-white p-6 shadow-soft">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-lg bg-ocean text-2xl font-black text-white">
            {initials(user?.name)}
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-spruce">Profile</p>
            <h1 className="text-2xl font-black text-ink">{user?.name}</h1>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <UserRound className="h-5 w-5 text-ocean" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-500">Name</p>
            <p className="font-semibold text-ink">{user?.name}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <Mail className="h-5 w-5 text-ocean" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-500">Email</p>
            <p className="break-all font-semibold text-ink">{user?.email}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
