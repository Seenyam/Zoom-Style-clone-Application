import crypto from "crypto";
import { Meeting } from "../models/Meeting.js";

const segment = () => crypto.randomBytes(2).toString("hex").toUpperCase();

export const createRoomId = () => `${segment()}-${segment()}-${segment()}`;

export const generateUniqueRoomId = async () => {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const roomId = createRoomId();
    const exists = await Meeting.exists({ roomId });
    if (!exists) {
      return roomId;
    }
  }

  return crypto.randomUUID();
};

export const normalizeRoomId = (roomId = "") => roomId.trim().toUpperCase();
