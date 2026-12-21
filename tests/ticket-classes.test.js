import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("GET /api/ticket-classes", () => {
  test("returns array of ticket classes", async () => {
    const response = await request(app).get("/api/ticket-classes");

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test("each ticket class has class, name, pricePerKm, amenities, description", async () => {
    const response = await request(app).get("/api/ticket-classes");

    response.body.forEach((ticketClass) => {
      expect(ticketClass).toEqual(
        expect.objectContaining({
          class: expect.any(String),
          name: expect.any(String),
          pricePerKm: expect.any(Number),
          amenities: expect.any(Array),
          description: expect.any(String),
        })
      );
    });
  });

  test("includes standard, premium, and first", async () => {
    const response = await request(app).get("/api/ticket-classes");
    const classes = response.body.map((ticketClass) => ticketClass.class);

    expect(classes).toEqual(expect.arrayContaining(["standard", "premium", "first"]));
  });
});