import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/trips/:id/schedules", () => {
  test("returns schedules for a trip", async () => {
    const response = await request(app).get("/api/trips/alpine-panorama/schedules");
    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test("returns schedules for a trip in a valid month", async () => {
    const response = await request(app).get("/api/trips/alpine-panorama/schedules?month=5");
    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
  });

  test("returns empty array for a month the trip does not run", async () => {
    const response = await request(app).get("/api/trips/alpine-panorama/schedules?month=1");
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  test("returns 400 for invalid month", async () => {
    const response = await request(app).get("/api/trips/alpine-panorama/schedules?month=13");
    expect(response.status).toBe(400);
  });
});