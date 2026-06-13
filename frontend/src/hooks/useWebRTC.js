import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? "http://localhost:5000";

const iceServers = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};

export const useWebRTC = ({ roomId, token }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [connectionState, setConnectionState] = useState("connecting");
  const [mediaState, setMediaState] = useState({
    isMuted: false,
    isCameraOff: false,
    isScreenSharing: false,
    hasRaisedHand: false
  });

  const socketRef = useRef(null);
  const peersRef = useRef(new Map());
  const localStreamRef = useRef(null);
  const cameraTrackRef = useRef(null);

  const removePeer = useCallback((socketId) => {
    const peer = peersRef.current.get(socketId);
    if (peer) {
      peer.close();
      peersRef.current.delete(socketId);
    }

    setRemoteStreams((current) => {
      const next = { ...current };
      delete next[socketId];
      return next;
    });
  }, []);

  const createPeerConnection = useCallback(
    (targetSocketId) => {
      if (peersRef.current.has(targetSocketId)) {
        return peersRef.current.get(targetSocketId);
      }

      const peer = new RTCPeerConnection(iceServers);

      localStreamRef.current?.getTracks().forEach((track) => {
        peer.addTrack(track, localStreamRef.current);
      });

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit("webrtc:ice-candidate", {
            targetSocketId,
            candidate: event.candidate
          });
        }
      };

      peer.ontrack = (event) => {
        const [stream] = event.streams;
        if (!stream) {
          return;
        }

        setRemoteStreams((current) => ({
          ...current,
          [targetSocketId]: {
            socketId: targetSocketId,
            stream
          }
        }));
      };

      peer.onconnectionstatechange = () => {
        if (["closed", "failed", "disconnected"].includes(peer.connectionState)) {
          removePeer(targetSocketId);
        }
      };

      peersRef.current.set(targetSocketId, peer);
      return peer;
    },
    [removePeer]
  );

  const makeOffer = useCallback(
    async (targetSocketId) => {
      const peer = createPeerConnection(targetSocketId);
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socketRef.current?.emit("webrtc:offer", {
        targetSocketId,
        offer
      });
    },
    [createPeerConnection]
  );

  useEffect(() => {
    let isMounted = true;
    const activePeers = peersRef.current;

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: true
        });

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStreamRef.current = stream;
        cameraTrackRef.current = stream.getVideoTracks()[0] ?? null;
        setLocalStream(stream);

        const socket = io(SOCKET_URL, {
          auth: { token },
          transports: ["websocket", "polling"]
        });

        socketRef.current = socket;

        socket.on("connect", () => {
          setConnectionState("connected");
          socket.emit("room:join", { roomId });
        });

        socket.on("connect_error", () => {
          setConnectionState("error");
          setError("Unable to connect to the meeting server.");
        });

        socket.on("room:error", ({ message }) => {
          setError(message);
        });

        socket.on("room:users", async ({ participants: existingParticipants, self }) => {
          setParticipants([self, ...existingParticipants]);
          await Promise.all(existingParticipants.map((participant) => makeOffer(participant.socketId)));
        });

        socket.on("room:participants", (nextParticipants) => {
          setParticipants(nextParticipants);
        });

        socket.on("room:user-joined", (participant) => {
          setParticipants((current) => {
            if (current.some((item) => item.socketId === participant.socketId)) {
              return current;
            }

            return [...current, participant];
          });
        });

        socket.on("room:user-left", ({ socketId }) => {
          removePeer(socketId);
          setParticipants((current) => current.filter((participant) => participant.socketId !== socketId));
        });

        socket.on("webrtc:offer", async ({ fromSocketId, offer }) => {
          const peer = createPeerConnection(fromSocketId);
          await peer.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          socket.emit("webrtc:answer", {
            targetSocketId: fromSocketId,
            answer
          });
        });

        socket.on("webrtc:answer", async ({ fromSocketId, answer }) => {
          const peer = peersRef.current.get(fromSocketId);
          if (peer && peer.signalingState !== "stable") {
            await peer.setRemoteDescription(new RTCSessionDescription(answer));
          }
        });

        socket.on("webrtc:ice-candidate", async ({ fromSocketId, candidate }) => {
          const peer = peersRef.current.get(fromSocketId);
          if (peer && candidate) {
            await peer.addIceCandidate(new RTCIceCandidate(candidate));
          }
        });

        socket.on("chat:message", (message) => {
          setMessages((current) => [...current, message]);
        });

        socket.on("media:changed", (participant) => {
          setParticipants((current) =>
            current.map((item) => (item.socketId === participant.socketId ? { ...item, ...participant } : item))
          );
        });

        socket.on("hand:changed", (participant) => {
          setParticipants((current) =>
            current.map((item) => (item.socketId === participant.socketId ? { ...item, ...participant } : item))
          );
        });

        socket.on("screen:changed", (participant) => {
          setParticipants((current) =>
            current.map((item) => (item.socketId === participant.socketId ? { ...item, ...participant } : item))
          );
        });
      } catch (err) {
        setConnectionState("error");
        setError(err.message || "Camera or microphone access failed.");
      }
    };

    start();

    return () => {
      isMounted = false;
      socketRef.current?.emit("room:leave");
      socketRef.current?.disconnect();
      activePeers.forEach((peer) => peer.close());
      activePeers.clear();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      setRemoteStreams({});
    };
  }, [roomId, token, makeOffer, createPeerConnection, removePeer]);

  const emitMediaState = useCallback((nextState) => {
    socketRef.current?.emit("media:toggle", {
      isMuted: nextState.isMuted,
      isCameraOff: nextState.isCameraOff
    });
  }, []);

  const toggleMic = useCallback(() => {
    setMediaState((current) => {
      const next = { ...current, isMuted: !current.isMuted };
      localStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = current.isMuted;
      });
      emitMediaState(next);
      return next;
    });
  }, [emitMediaState]);

  const toggleCamera = useCallback(() => {
    setMediaState((current) => {
      const next = { ...current, isCameraOff: !current.isCameraOff };
      localStreamRef.current?.getVideoTracks().forEach((track) => {
        track.enabled = current.isCameraOff;
      });
      emitMediaState(next);
      return next;
    });
  }, [emitMediaState]);

  const replaceVideoTrack = useCallback(async (nextTrack) => {
    const replacements = [];

    peersRef.current.forEach((peer) => {
      const sender = peer.getSenders().find((item) => item.track?.kind === "video");
      if (sender) {
        replacements.push(sender.replaceTrack(nextTrack));
      }
    });

    await Promise.all(replacements);
  }, []);

  const stopScreenShare = useCallback(async () => {
    const cameraTrack = cameraTrackRef.current;
    if (!cameraTrack) {
      return;
    }

    await replaceVideoTrack(cameraTrack);
    const stream = new MediaStream([cameraTrack, ...localStreamRef.current.getAudioTracks()]);
    localStreamRef.current = stream;
    setLocalStream(stream);
    setMediaState((current) => ({ ...current, isScreenSharing: false }));
    socketRef.current?.emit("screen:share", { isScreenSharing: false });
  }, [replaceVideoTrack]);

  const toggleScreenShare = useCallback(async () => {
    if (mediaState.isScreenSharing) {
      await stopScreenShare();
      return;
    }

    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const [screenTrack] = screenStream.getVideoTracks();

    if (!screenTrack) {
      return;
    }

    await replaceVideoTrack(screenTrack);
    const stream = new MediaStream([screenTrack, ...localStreamRef.current.getAudioTracks()]);
    localStreamRef.current = stream;
    setLocalStream(stream);
    setMediaState((current) => ({ ...current, isScreenSharing: true }));
    socketRef.current?.emit("screen:share", { isScreenSharing: true });
    screenTrack.onended = stopScreenShare;
  }, [mediaState.isScreenSharing, replaceVideoTrack, stopScreenShare]);

  const toggleRaiseHand = useCallback(() => {
    setMediaState((current) => {
      const next = { ...current, hasRaisedHand: !current.hasRaisedHand };
      socketRef.current?.emit("hand:raise", { hasRaisedHand: next.hasRaisedHand });
      return next;
    });
  }, []);

  const sendMessage = useCallback((message) => {
    socketRef.current?.emit("chat:message", { message });
  }, []);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit("room:leave");
    socketRef.current?.disconnect();
  }, []);

  return {
    localStream,
    remoteStreams: Object.values(remoteStreams),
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
  };
};
