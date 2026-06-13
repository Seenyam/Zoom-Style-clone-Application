import { CalendarDays, Copy, Plus, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, http } from "../api/http.js";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useAuth } from "../context/useAuth.js";
import { formatMeetingDate } from "../utils/meeting.js";

export const Dashboard = () => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await http.get("/history");
        setMeetings(data.meetings ?? []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
  }, []);

  const copyLink = async (link) => {
    await navigator.clipboard.writeText(link);
  };

  return (
    <section className="container-page py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-spruce">Dashboard</p>
          <h1 className="mt-2 text-3xl font-black text-ink">Welcome, {user?.name}</h1>
          <p className="mt-2 text-slate-600">{user?.email}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button as={Link} to="/create">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Meeting
          </Button>
          <Button as={Link} to="/join" variant="ghost">
            <Video className="h-4 w-4" aria-hidden="true" />
            Join Meeting
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total meetings</p>
          <p className="mt-3 text-3xl font-black text-ink">{meetings.length}</p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Live rooms</p>
          <p className="mt-3 text-3xl font-black text-spruce">
            {meetings.filter((meeting) => meeting.status === "live").length}
          </p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Account</p>
          <p className="mt-3 text-lg font-bold text-ink">Protected by JWT</p>
        </div>
      </div>

      <div className="mt-8 rounded-lg bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <h2 className="text-xl font-bold text-ink">Previous Meetings</h2>
          <CalendarDays className="h-5 w-5 text-slate-400" aria-hidden="true" />
        </div>

        {error && <div className="mt-4"><Alert>{error}</Alert></div>}

        {isLoading ? (
          <p className="py-8 text-sm text-slate-500">Loading meetings...</p>
        ) : meetings.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-semibold text-slate-700">No meetings yet</p>
            <p className="mt-2 text-sm text-slate-500">Create your first room from the button above.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {meetings.map((meeting) => (
              <div key={meeting.roomId} className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-ink">{meeting.title}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {meeting.roomId} · {formatMeetingDate(meeting.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button as={Link} to={`/meeting/${meeting.roomId}`} size="sm">
                    Open
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => copyLink(meeting.link)} aria-label="Copy meeting link">
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
