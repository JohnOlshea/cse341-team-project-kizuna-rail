import { describe, expect, test } from "vitest";
import bcrypt from "bcrypt";
import request from "supertest";
import app from "../app.js";
import Role from "../src/models/schemas/roles.js";
import User from "../src/models/schemas/users.js";

describe("FS2 Auth UI + Dashboards", () => {
  test("signed-out dashboard redirects to login", async () => {
    const response = await request(app).get("/dashboard");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  test("signed-out header shows Register and Sign In", async () => {
    const response = await request(app).get("/");
    expect(response.status).toBe(200);
    expect(response.text).toContain("/register");
    expect(response.text).toContain("/login");
  });

  test("register redirects to dashboard and header shows Dashboard", async () => {
    const agent = request.agent(app);
    const response = await agent.post("/register").type("form").send({
      displayName: "FS2 User",
      username: "fs2user",
      email: "fs2@example.com",
      password: "password123",
    });
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/dashboard");
    const dashboard = await agent.get("/dashboard");
    expect(dashboard.status).toBe(200);
    expect(dashboard.text).toContain("FS2 User");
    expect(dashboard.text).toContain("fs2@example.com");
    expect(dashboard.text).not.toContain("/admin");
  });

  test("signed-in user visiting login redirects to dashboard", async () => {
    const agent = request.agent(app);
    await agent.post("/register").type("form").send({
      displayName: "FS2 User",
      username: "fs2user2",
      email: "fs2b@example.com",
      password: "password123",
    });
    const response = await agent.get("/login");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/dashboard");
  });

  test("admin login redirects to admin and header shows Admin", async () => {
    const adminRole = await Role.findOne({ name: "admin" });
    const passwordHash = await bcrypt.hash("adminpassword123", 12);
    await User.create({
      displayName: "Admin User",
      username: "fs2admin",
      email: "fs2admin@example.com",
      passwordHash,
      role: adminRole._id,
    });
    const agent = request.agent(app);
    const loginResponse = await agent.post("/login").type("form").send({
      email: "fs2admin@example.com",
      password: "adminpassword123",
    });
    expect(loginResponse.status).toBe(302);
    expect(loginResponse.headers.location).toBe("/admin");
    const home = await agent.get("/");
    expect(home.text).toContain("/admin");
  });

  test("logout destroys session and dashboard redirects to login", async () => {
    const agent = request.agent(app);
    await agent.post("/register").type("form").send({
      displayName: "FS2 User",
      username: "fs2user3",
      email: "fs2c@example.com",
      password: "password123",
    });
    const logoutResponse = await agent.post("/logout");
    expect(logoutResponse.status).toBe(302);
    const dashboard = await agent.get("/dashboard");
    expect(dashboard.status).toBe(302);
    expect(dashboard.headers.location).toBe("/login");
  });
});