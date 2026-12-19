import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/trips", () => {
  test("returns a successful JSON response", async () => {
    const response = await request(app).get("/api/trips");
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("application/json");
    expect(response.body).toBeInstanceOf(Array);
  });

  test("returns the trips from the starter data", async () => {
    const response = await request(app).get("/api/trips");
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(6);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "alpine-panorama",
          name: "Alpine Panorama Express",
        }),
      ])
    );
  });
});

describe("GET /api/trips/:id", () => {
  test("returns one trip by id", async () => {
    const response = await request(app).get("/api/trips/alpine-panorama");
    expect(response.status).toBe(200);
    expect(response.body.id).toBe("alpine-panorama");
  });

  test("returns 404 for unknown trip", async () => {
    const response = await request(app).get("/api/trips/does-not-exist");
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("error", "Trip not found");
  });
});