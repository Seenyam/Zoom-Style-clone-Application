import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

const createAuthenticatedUser = async (email = "host@example.com") => {
  const response = await request(app).post("/api/signup").send({
    name: "Meeting Host",
    email,
    password: "Password123"
  });

  return response.body.token;
};

describe("Meeting API", () => {
  it("creates a meeting with a unique room ID and link", async () => {
    const token = await createAuthenticatedUser();

    const response = await request(app)
      .post("/api/meeting/create")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Weekly Sync" });

    expect(response.status).toBe(201);
    expect(response.body.meeting.roomId).toMatch(/^[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
    expect(response.body.meeting.link).toContain(response.body.meeting.roomId);
  });

  it("lets another authenticated user join an existing meeting", async () => {
    const hostToken = await createAuthenticatedUser("host2@example.com");
    const guestToken = await createAuthenticatedUser("guest2@example.com");

    const createResponse = await request(app)
      .post("/api/meeting/create")
      .set("Authorization", `Bearer ${hostToken}`)
      .send({ title: "Product Review" });

    const joinResponse = await request(app)
      .post("/api/meeting/join")
      .set("Authorization", `Bearer ${guestToken}`)
      .send({ roomId: createResponse.body.meeting.roomId });

    expect(joinResponse.status).toBe(200);
    expect(joinResponse.body.meeting.title).toBe("Product Review");
  });

  it("returns meeting history for the signed-in user", async () => {
    const token = await createAuthenticatedUser("history@example.com");

    await request(app)
      .post("/api/meeting/create")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Roadmap" });

    const response = await request(app).get("/api/history").set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.meetings).toHaveLength(1);
    expect(response.body.meetings[0].title).toBe("Roadmap");
  });

  it("rejects unknown room IDs", async () => {
    const token = await createAuthenticatedUser("missing@example.com");

    const response = await request(app)
      .post("/api/meeting/join")
      .set("Authorization", `Bearer ${token}`)
      .send({ roomId: "NOPE-404" });

    expect(response.status).toBe(404);
  });
});
