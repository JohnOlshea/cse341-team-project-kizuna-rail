import { createUser, findUserByEmail, findUserByUsername, verifyPassword } from "../models/users.js";

export function registerPage(req, res) {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.render("register", { title: "Create Account", message: null });
}

export function loginPage(req, res) {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  return res.render("login", { title: "Sign In", message: null });
}

export function dashboardPage(req, res) {
  return res.render("dashboard", { title: "Dashboard" });
}

export function adminDashboardPage(req, res) {
  return res.render("admin-dashboard", { title: "Admin Dashboard" });
}

export async function register(req, res, next) {
  try {
    const { displayName, username, email, password } = req.body || {};
    if (!displayName || !username || !email || !password) {
      return res.status(400).render("register", { title: "Create Account", message: "All fields are required." });
    }
    if (password.length < 8) {
      return res.status(400).render("register", { title: "Create Account", message: "Password must be at least 8 characters." });
    }
    const existingEmail = await findUserByEmail(email);
    const existingUsername = await findUserByUsername(username);
    if (existingEmail || existingUsername) {
      return res.status(409).render("register", { title: "Create Account", message: "Email or username is already taken." });
    }
    const user = await createUser({ displayName, username, email, password });
    req.session.user = user;
    return res.redirect("/dashboard");
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).render("register", { title: "Create Account", message: "Email or username is already taken." });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(401).render("login", { title: "Sign In", message: "Invalid email or password." });
    }
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).render("login", { title: "Sign In", message: "Invalid email or password." });
    }
    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).render("login", { title: "Sign In", message: "Invalid email or password." });
    }
    const roleName = user.role?.name || "customer";
    req.session.user = {
      id: user._id.toString(),
      displayName: user.displayName,
      username: user.username,
      email: user.email,
      role: roleName,
    };
    if (roleName === "admin") {
      return res.redirect("/admin");
    }
    return res.redirect("/dashboard");
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
    res.clearCookie("connect.sid");
    return res.redirect("/");
  } catch (error) {
    return next(error);
  }
}