import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("Authentication API", () => {
  it("signs up a user and returns a JWT", async () => {
    const response = await request(app).post("/api/signup").send({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "Password123"
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe("ada@example.com");
    expect(response.body.user.password).toBeUndefined();
  });

  it("prevents duplicate accounts", async () => {
    const payload = {
      name: "Grace Hopper",
      email: "grace@example.com",
      password: "Password123"
    };

    await request(app).post("/api/signup").send(payload);
    const response = await request(app).post("/api/signup").send(payload);

    expect(response.status).toBe(409);
  });

  it("logs in and reads the authenticated profile", async () => {
    await request(app).post("/api/signup").send({
      name: "Katherine Johnson",
      email: "katherine@example.com",
      password: "Password123"
    });

    const loginResponse = await request(app).post("/api/login").send({
      email: "katherine@example.com",
      password: "Password123"
    });

    const profileResponse = await request(app)
      .get("/api/profile")
      .set("Authorization", `Bearer ${loginResponse.body.token}`);

    expect(loginResponse.status).toBe(200);
    expect(profileResponse.status).toBe(200);
    expect(profileResponse.body.user.email).toBe("katherine@example.com");
  });
});
