import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

const bookingForm = {
  scheduleId: "1",
  tripId: "alpine-panorama",
  ticketClass: "standard",
  selectedDay: "monday",
  "passengers[0][firstName]": "Test",
  "passengers[0][lastName]": "User",
  "passengers[0][email]": "test@example.com",
  "passengers[0][phone]": "+81 120-123-4567",
};

const register = async (agent, username, email) => {
  await agent.post("/register").type("form").send({
    displayName: "Test User",
    username,
    email,
    password: "password123",
  });
};

describe("FS3 My Bookings + Ownership", () => {
  test("signed-out my-bookings redirects to login", async () => {
    const response = await request(app).get("/my-bookings");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  test("customer sees only own bookings, cannot see other user's booking", async () => {
    const agentA = request.agent(app);
    await register(agentA, "usera", "a@example.com");
    await agentA.post("/trips/book").type("form").send(bookingForm);
    const listA = await agentA.get("/api/bookings");
    expect(listA.body).toHaveLength(1);
    const bookingId = listA.body[0].id;

    const agentB = request.agent(app);
    await register(agentB, "userb", "b@example.com");
    const listB = await agentB.get("/api/bookings");
    expect(listB.body).toHaveLength(0);

    const detailB = await agentB.get(`/api/bookings/${bookingId}`);
    expect(detailB.status).toBe(403);

    const pageB = await agentB.get(`/trips/confirmation/${bookingId}`);
    expect(pageB.status).toBe(403);

    const myPageA = await agentA.get("/my-bookings");
    expect(myPageA.status).toBe(200);
    expect(myPageA.text).toContain(bookingId);
  });
});