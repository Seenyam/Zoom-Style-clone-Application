import { Router } from "express";
import { createMeeting, endMeeting, getMeeting, joinMeeting } from "../controllers/meetingController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createMeetingValidators,
  joinMeetingValidators,
  roomIdParamValidators
} from "../validators/meetingValidators.js";

export const meetingRoutes = Router();

meetingRoutes.post("/create", authenticate, createMeetingValidators, validate, createMeeting);
meetingRoutes.post("/join", authenticate, joinMeetingValidators, validate, joinMeeting);
meetingRoutes.get("/:id", authenticate, roomIdParamValidators, validate, getMeeting);
meetingRoutes.patch("/:id/end", authenticate, roomIdParamValidators, validate, endMeeting);
