import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/stations", () => {
  test("returns 12 stations", async () => {
    const response = await request(app).get("/api/stations");

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body).toHaveLength(12);
  });

  test("each station has id, name, prefecture, region, facilities, description", async () => {
    const response = await request(app).get("/api/stations");

    response.body.forEach((station) => {
      expect(station).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          prefecture: expect.any(String),
          region: expect.any(String),
          facilities: expect.any(Array),
          description: expect.any(String),
        })
      );
    });
  });

  test("filters by region with ?region=kansai", async () => {
    const response = await request(app).get("/api/stations?region=kansai");

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    response.body.forEach((station) => {
      expect(station.region).toBe("kansai");
    });
  });
});

describe("GET /api/stations/:stationId", () => {
  test("returns one station for nagoya", async () => {
    const response = await request(app).get("/api/stations/nagoya");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Nagoya Station");
    expect(response.body.prefecture).toBe("Aichi");
  });

  test("returns 404 for unknown station", async () => {
    const response = await request(app).get("/api/stations/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual(
      expect.objectContaining({ error: "Station not found" })
    );
  });
});