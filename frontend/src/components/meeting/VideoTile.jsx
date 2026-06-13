import { Hand, MicOff, MonitorUp, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { initials } from "../../utils/meeting.js";

export const VideoTile = ({ stream, name, isLocal, isMuted, isCameraOff, isScreenSharing, hasRaisedHand }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <article className="relative min-h-[220px] overflow-hidden rounded-lg bg-slate-900 shadow-sm ring-1 ring-white/10">
      {stream && !isCameraOff ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="h-full min-h-[220px] w-full object-cover"
        />
      ) : (
        <div className="grid h-full min-h-[220px] place-items-center bg-slate-800">
          <div className="grid h-20 w-20 place-items-center rounded-lg bg-slate-700 text-2xl font-black text-white">
            {initials(name)}
          </div>
        </div>
      )}

      <div className="absolute left-3 top-3 flex gap-2">
        {hasRaisedHand && (
          <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-400 text-slate-950" title="Raised hand">
            <Hand className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
        {isScreenSharing && (
          <span className="grid h-8 w-8 place-items-center rounded-md bg-emerald-500 text-white" title="Screen sharing">
            <MonitorUp className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-md bg-black/45 px-3 py-2 text-white backdrop-blur">
        <span className="truncate text-sm font-semibold">
          {name}
          {isLocal ? " (You)" : ""}
        </span>
        <span className="flex shrink-0 gap-2">
          {isMuted && <MicOff className="h-4 w-4" aria-hidden="true" />}
          {isCameraOff && <VideoOff className="h-4 w-4" aria-hidden="true" />}
        </span>
      </div>
    </article>
  );
};
