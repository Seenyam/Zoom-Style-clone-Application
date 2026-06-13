import { Hand, LogOut, MessageSquareText, Mic, MicOff, MonitorUp, UsersRound, Video, VideoOff } from "lucide-react";

const controlClass =
  "focus-ring grid h-11 w-11 place-items-center rounded-md bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-50";

export const MeetingControls = ({
  mediaState,
  onToggleMic,
  onToggleCamera,
  onToggleScreen,
  onToggleHand,
  onLeave,
  onToggleChat,
  onToggleParticipants
}) => (
  <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg bg-slate-950/90 p-3 shadow-soft">
    <button className={controlClass} onClick={onToggleMic} title={mediaState.isMuted ? "Unmute" : "Mute"}>
      {mediaState.isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
    </button>
    <button className={controlClass} onClick={onToggleCamera} title={mediaState.isCameraOff ? "Start camera" : "Stop camera"}>
      {mediaState.isCameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
    </button>
    <button
      className={`${controlClass} ${mediaState.isScreenSharing ? "bg-emerald-500 text-white hover:bg-emerald-600" : ""}`}
      onClick={onToggleScreen}
      title={mediaState.isScreenSharing ? "Stop screen share" : "Share screen"}
    >
      <MonitorUp className="h-5 w-5" />
    </button>
    <button
      className={`${controlClass} ${mediaState.hasRaisedHand ? "bg-amber-400 text-slate-950 hover:bg-amber-500" : ""}`}
      onClick={onToggleHand}
      title={mediaState.hasRaisedHand ? "Lower hand" : "Raise hand"}
    >
      <Hand className="h-5 w-5" />
    </button>
    <button className={controlClass} onClick={onToggleChat} title="Chat">
      <MessageSquareText className="h-5 w-5" />
    </button>
    <button className={controlClass} onClick={onToggleParticipants} title="Participants">
      <UsersRound className="h-5 w-5" />
    </button>
    <button className="focus-ring grid h-11 w-11 place-items-center rounded-md bg-rose-600 text-white transition hover:bg-rose-700" onClick={onLeave} title="Leave meeting">
      <LogOut className="h-5 w-5" />
    </button>
  </div>
);
