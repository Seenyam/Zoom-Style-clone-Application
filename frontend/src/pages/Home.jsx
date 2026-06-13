import { createElement } from "react";
import { ArrowRight, CalendarCheck, MessageSquareText, MonitorUp, ShieldCheck, UsersRound, Video } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button.jsx";
import { useAuth } from "../context/useAuth.js";

const features = [
  {
    icon: Video,
    title: "Live video rooms",
    text: "Peer-to-peer audio and video powered by WebRTC signaling."
  },
  {
    icon: MessageSquareText,
    title: "Realtime meeting chat",
    text: "Room chat is broadcast instantly and persisted for context."
  },
  {
    icon: ShieldCheck,
    title: "Secure access",
    text: "JWT authentication, password hashing, rate limiting, and protected routes."
  }
];

export const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <section className="overflow-hidden bg-white">
        <div className="container-page grid gap-10 py-14 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_0.95fr] lg:items-center lg:py-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-spruce">
              <span className="h-2 w-2 rounded-full bg-spruce" />
              Production-ready meeting platform
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight text-ink sm:text-5xl lg:text-6xl">
              MeetWave
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Create secure rooms, invite teammates, share screens, chat in realtime, and keep meeting history in one polished full-stack application.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button as={Link} to={isAuthenticated ? "/create" : "/signup"} size="lg">
                <Video className="h-5 w-5" aria-hidden="true" />
                Create Meeting
              </Button>
              <Button as={Link} to={isAuthenticated ? "/join" : "/login"} variant="ghost" size="lg">
                Join Meeting
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="relative min-h-[460px]">
            <div className="absolute inset-0 rounded-[2rem] bg-slate-950 shadow-soft" />
            <div className="absolute inset-4 overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-900 p-4 text-white">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-sm text-slate-300">Design Review</p>
                  <p className="font-semibold">Live Room</p>
                </div>
                <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-bold">REC</span>
              </div>

              <div className="grid h-[310px] grid-cols-2 gap-3 py-4">
                <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-blue-500 to-slate-800 p-4">
                  <span className="absolute bottom-3 left-3 rounded-md bg-black/30 px-2 py-1 text-xs">Maya</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-emerald-500 to-slate-800 p-4">
                  <span className="absolute bottom-3 left-3 rounded-md bg-black/30 px-2 py-1 text-xs">Noah</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-coral to-slate-800 p-4">
                  <span className="absolute bottom-3 left-3 rounded-md bg-black/30 px-2 py-1 text-xs">Ari</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-amber-400 to-slate-800 p-4">
                  <span className="absolute bottom-3 left-3 rounded-md bg-black/30 px-2 py-1 text-xs">Sam</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[Video, MonitorUp, UsersRound, CalendarCheck].map((Icon, index) => (
                  <div key={index} className="grid h-12 place-items-center rounded-md bg-white/10">
                    {createElement(Icon, { className: "h-5 w-5", "aria-hidden": "true" })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-mist py-14">
        <div className="container-page grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-lg bg-white p-6 shadow-sm">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-ocean">
                {createElement(Icon, { className: "h-5 w-5", "aria-hidden": "true" })}
              </div>
              <h2 className="mt-5 text-lg font-bold text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};
