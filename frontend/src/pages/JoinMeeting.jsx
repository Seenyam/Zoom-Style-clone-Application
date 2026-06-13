import { LogIn } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage, http } from "../api/http.js";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { formatRoomId } from "../utils/meeting.js";

export const JoinMeeting = () => {
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const navigate = useNavigate();

  const joinMeeting = async (event) => {
    event.preventDefault();
    setError("");
    setIsJoining(true);

    try {
      const formattedRoomId = formatRoomId(roomId);
      const { data } = await http.post("/meeting/join", { roomId: formattedRoomId });
      navigate(`/meeting/${data.meeting.roomId}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <section className="container-page grid min-h-[calc(100vh-8rem)] place-items-center py-12">
      <form onSubmit={joinMeeting} className="w-full max-w-lg rounded-lg bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wider text-spruce">Join Meeting</p>
        <h1 className="mt-2 text-3xl font-black text-ink">Enter room ID</h1>
        <p className="mt-3 text-slate-600">Use the code shared by the meeting host.</p>

        <div className="mt-6 space-y-5">
          {error && <Alert>{error}</Alert>}
          <label className="block space-y-2">
            <span className="label">Room ID</span>
            <input
              className="input-field text-lg font-bold uppercase tracking-wide"
              value={roomId}
              onChange={(event) => setRoomId(formatRoomId(event.target.value))}
              placeholder="ABCD-1234-EFGH"
              required
            />
          </label>
          <Button className="w-full" type="submit" disabled={isJoining}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {isJoining ? "Joining" : "Join Meeting"}
          </Button>
        </div>
      </form>
    </section>
  );
};
