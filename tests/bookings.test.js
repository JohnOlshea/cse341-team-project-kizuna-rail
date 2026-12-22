import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/bookings", () => {
  test("returns 401 when signed-out", async () => {
    const response = await request(app).get("/api/bookings");
    expect(response.status).toBe(401);
  });

  test("returns empty array when signed-in and no bookings exist", async () => {
    const agent = request.agent(app);
    await agent.post("/register").type("form").send({
      displayName: "Test User",
      username: "testuser",
      email: "test@example.com",
      password: "password123",
    });
    const response = await agent.get("/api/bookings");
    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body).toHaveLength(0);
  });

  test("returns a booking created via the form POST", async () => {
    const agent = request.agent(app);
    await agent.post("/register").type("form").send({
      displayName: "Test User",
      username: "testuser",
      email: "test@example.com",
      password: "password123",
    });
    const postResponse = await agent.post("/trips/book").type("form").send({
      scheduleId: "1",
      tripId: "alpine-panorama",
      ticketClass: "standard",
      selectedDay: "monday",
      "passengers[0][firstName]": "Test",
      "passengers[0][lastName]": "User",
      "passengers[0][email]": "test@example.com",
      "passengers[0][phone]": "+81 120-123-4567",
    });
    expect(postResponse.status).toBe(302);
    const getResponse = await agent.get("/api/bookings");
    expect(getResponse.status).toBe(200);
    expect(getResponse.body).toHaveLength(1);
    expect(getResponse.body[0]).toEqual(
      expect.objectContaining({
        tripId: "alpine-panorama",
        ticketClass: "standard",
      })
    );
  });
});