const rooms = new Map();

const getRoom = (roomId) => {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Map());
  }

  return rooms.get(roomId);
};

export const addParticipant = (roomId, participant) => {
  const room = getRoom(roomId);
  room.set(participant.socketId, participant);
  return [...room.values()];
};

export const updateParticipant = (roomId, socketId, updates) => {
  const room = rooms.get(roomId);
  if (!room?.has(socketId)) {
    return null;
  }

  const next = { ...room.get(socketId), ...updates };
  room.set(socketId, next);
  return next;
};

export const removeParticipant = (roomId, socketId) => {
  const room = rooms.get(roomId);
  if (!room) {
    return [];
  }

  room.delete(socketId);
  const participants = [...room.values()];

  if (participants.length === 0) {
    rooms.delete(roomId);
  }

  return participants;
};

export const getParticipants = (roomId) => [...(rooms.get(roomId)?.values() ?? [])];
