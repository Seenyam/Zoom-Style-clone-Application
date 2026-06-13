import { Hand, MicOff, MonitorUp, VideoOff } from "lucide-react";
import { initials } from "../../utils/meeting.js";

export const ParticipantsPanel = ({ participants }) => (
  <aside className="rounded-lg bg-white shadow-soft">
    <div className="border-b border-slate-200 px-4 py-3">
      <h2 className="font-bold text-ink">Participants ({participants.length})</h2>
    </div>
    <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
      {participants.map((participant) => (
        <div key={participant.socketId} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-slate-100 text-sm font-bold text-slate-700">
              {initials(participant.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{participant.name}</p>
              <p className="text-xs capitalize text-slate-500">{participant.role}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2 text-slate-500">
            {participant.isMuted && <MicOff className="h-4 w-4" aria-hidden="true" />}
            {participant.isCameraOff && <VideoOff className="h-4 w-4" aria-hidden="true" />}
            {participant.hasRaisedHand && <Hand className="h-4 w-4 text-amber-500" aria-hidden="true" />}
            {participant.isScreenSharing && <MonitorUp className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
          </div>
        </div>
      ))}
    </div>
  </aside>
);
