import { ArrowLeft, Copy, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage, http } from "../api/http.js";
import { ChatPanel } from "../components/meeting/ChatPanel.jsx";
import { MeetingControls } from "../components/meeting/MeetingControls.jsx";
import { ParticipantsPanel } from "../components/meeting/ParticipantsPanel.jsx";
import { VideoTile } from "../components/meeting/VideoTile.jsx";
import { Alert } from "../components/ui/Alert.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useAuth } from "../context/useAuth.js";
import { useWebRTC } from "../hooks/useWebRTC.js";

export const MeetingRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [meeting, setMeeting] = useState(null);
  const [historyMessages, setHistoryMessages] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [showChat, setShowChat] = useState(true);
  const [showParticipants, setShowParticipants] = useState(true);

  const {
    localStream,
    remoteStreams,
    participants,
    messages,
    error,
    connectionState,
    mediaState,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
    toggleRaiseHand,
    sendMessage,
    leaveRoom
  } = useWebRTC({ roomId, token });

  useEffect(() => {
    const loadMeeting = async () => {
      try {
        const { data } = await http.get(`/meeting/${roomId}`);
        setMeeting(data.meeting);
        setHistoryMessages(data.messages ?? []);
      } catch (err) {
        setLoadError(getErrorMessage(err));
      }
    };

    loadMeeting();
  }, [roomId]);

  const selfParticipant = participants.find((participant) => participant.userId === user?._id) ?? {
    name: user?.name,
    ...mediaState
  };

  const remoteTiles = useMemo(
    () =>
      remoteStreams.map(({ socketId, stream }) => ({
        socketId,
        stream,
        participant: participants.find((item) => item.socketId === socketId)
      })),
    [remoteStreams, participants]
  );

  const allMessages = [...historyMessages, ...messages];

  const handleLeave = () => {
    leaveRoom();
    navigate("/dashboard");
  };

  const copyRoom = async () => {
    await navigator.clipboard.writeText(meeting?.link ?? window.location.href);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/90">
        <div className="flex min-h-16 flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Button as={Link} to="/dashboard" variant="subtle" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Button>
            <div>
              <p className="text-sm text-slate-400">{meeting?.title ?? "Meeting"}</p>
              <h1 className="text-lg font-black">{roomId}</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              {connectionState}
            </span>
            <Button variant="subtle" size="sm" onClick={copyRoom}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Link
            </Button>
          </div>
        </div>
      </header>

      <main className="grid gap-4 p-4 lg:grid-cols-[1fr_340px]">
        <section className="min-w-0">
          {(loadError || error) && (
            <div className="mb-4">
              <Alert>{loadError || error}</Alert>
            </div>
          )}

          <div className="grid auto-rows-fr gap-3 md:grid-cols-2 xl:grid-cols-3">
            <VideoTile
              stream={localStream}
              name={user?.name}
              isLocal
              isMuted={mediaState.isMuted}
              isCameraOff={mediaState.isCameraOff}
              isScreenSharing={mediaState.isScreenSharing}
              hasRaisedHand={mediaState.hasRaisedHand}
            />
            {remoteTiles.map(({ socketId, stream, participant }) => (
              <VideoTile
                key={socketId}
                stream={stream}
                name={participant?.name ?? "Guest"}
                isMuted={participant?.isMuted}
                isCameraOff={participant?.isCameraOff}
                isScreenSharing={participant?.isScreenSharing}
                hasRaisedHand={participant?.hasRaisedHand}
              />
            ))}
          </div>

          <div className="sticky bottom-4 mt-4 flex justify-center">
            <MeetingControls
              mediaState={mediaState}
              onToggleMic={toggleMic}
              onToggleCamera={toggleCamera}
              onToggleScreen={toggleScreenShare}
              onToggleHand={toggleRaiseHand}
              onLeave={handleLeave}
              onToggleChat={() => setShowChat((value) => !value)}
              onToggleParticipants={() => setShowParticipants((value) => !value)}
            />
          </div>
        </section>

        <section className="grid gap-4">
          {showParticipants && <ParticipantsPanel participants={[selfParticipant, ...participants.filter((p) => p.userId !== user?._id)]} />}
          {showChat && <ChatPanel messages={allMessages} onSendMessage={sendMessage} />}
        </section>
      </main>
    </div>
  );
};
