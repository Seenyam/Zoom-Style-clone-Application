import { Check, Copy, Send, Video } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, http } from "../api/http.js";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";

export const CreateMeeting = () => {
  const [title, setTitle] = useState("Quick Meeting");
  const [meeting, setMeeting] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const createMeeting = async (event) => {
    event.preventDefault();
    setError("");
    setCopied(false);
    setIsCreating(true);

    try {
      const { data } = await http.post("/meeting/create", { title });
      setMeeting(data.meeting);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(meeting.link);
    setCopied(true);
  };

  const shareMeeting = async () => {
    if (navigator.share) {
      await navigator.share({
        title: meeting.title,
        text: `Join ${meeting.title}`,
        url: meeting.link
      });
      return;
    }

    await copyLink();
  };

  return (
    <section className="container-page grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-spruce">Create Meeting</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Start a new room</h1>
        <p className="mt-3 max-w-xl text-slate-600">
          Generate a unique room ID, copy the meeting link, and launch directly into the meeting screen.
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow-soft">
        <form onSubmit={createMeeting} className="space-y-5">
          {error && <Alert>{error}</Alert>}
          <label className="block space-y-2">
            <span className="label">Meeting title</span>
            <input className="input-field" value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <Button type="submit" disabled={isCreating}>
            <Video className="h-4 w-4" aria-hidden="true" />
            {isCreating ? "Creating" : "Create Meeting"}
          </Button>
        </form>

        {meeting && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-500">Room ID</p>
            <p className="mt-2 break-all text-2xl font-black text-ink">{meeting.roomId}</p>
            <p className="mt-4 break-all rounded-md bg-white p-3 text-sm text-slate-600 ring-1 ring-slate-200">
              {meeting.link}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button variant="ghost" onClick={copyLink}>
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button variant="ghost" onClick={shareMeeting}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Share
              </Button>
              <Button as={Link} to={`/meeting/${meeting.roomId}`}>
                Join Now
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
