import { describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import app from "../app.js";
import Role from "../src/models/schemas/roles.js";
import User from "../src/models/schemas/users.js";

describe("Core Authentication", () => {
  test("GET /register returns 200", async () => {
    const response = await request(app).get("/register");
    expect(response.status).toBe(200);
    expect(response.text).toContain("Create Account");
  });

  test("GET /login returns 200", async () => {
    const response = await request(app).get("/login");
    expect(response.status).toBe(200);
    expect(response.text).toContain("Sign In");
  });

  test("signed-out GET /admin redirects to /login", async () => {
    const response = await request(app).get("/admin");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  test("register creates customer even if body tries role=admin", async () => {
    const response = await request(app)
      .post("/register")
      .type("form")
      .send({
        displayName: "Test User",
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        role: "admin",
      });
    expect(response.status).toBe(302);

    const created = await User.findOne({ email: "test@example.com" }).populate("role");
    expect(created.role.name).toBe("customer");
    expect(created.passwordHash).not.toBe("password123");
  });

  test("customer GET /admin returns 403, admin GET /admin returns 200", async () => {
    const adminRole = await Role.findOne({ name: "admin" });
    const passwordHash = await bcrypt.hash("adminpassword123", 12);

    await User.create({
      displayName: "Admin User",
      username: "adminuser",
      email: "admin@example.com",
      passwordHash,
      role: adminRole._id,
    });

    const agent = request.agent(app);

    const loginResponse = await agent
      .post("/login")
      .type("form")
      .send({ email: "admin@example.com", password: "adminpassword123" });
    expect(loginResponse.status).toBe(302);

    const adminResponse = await agent.get("/admin");
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.text).toContain("Welcome to the Admin Dashboard");
  });

  test("customer cannot access /admin", async () => {
    const agent = request.agent(app);

    await agent
      .post("/register")
      .type("form")
      .send({
        displayName: "Customer User",
        username: "customeruser",
        email: "customer@example.com",
        password: "password123",
      });

    const response = await agent.get("/admin");
    expect(response.status).toBe(403);
  });
});