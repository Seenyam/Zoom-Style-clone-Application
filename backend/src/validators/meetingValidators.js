import { body, param } from "express-validator";

export const createMeetingValidators = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Meeting title must be between 2 and 120 characters."),
  body("settings.allowChat").optional().isBoolean().withMessage("allowChat must be true or false."),
  body("settings.allowScreenShare").optional().isBoolean().withMessage("allowScreenShare must be true or false."),
  body("settings.waitingRoom").optional().isBoolean().withMessage("waitingRoom must be true or false.")
];

export const joinMeetingValidators = [
  body("roomId")
    .trim()
    .matches(/^[A-Za-z0-9-]{6,64}$/)
    .withMessage("A valid room ID is required.")
];

export const roomIdParamValidators = [
  param("id")
    .trim()
    .matches(/^[A-Za-z0-9-]{6,64}$/)
    .withMessage("A valid room ID is required.")
];
