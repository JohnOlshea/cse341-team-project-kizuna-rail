import bcrypt from "bcrypt";
import Role from "./schemas/roles.js";
import User from "./schemas/users.js";

export async function createUser({ displayName, username, email, password }) {
  const customerRole = await Role.findOne({ name: "customer" });
  if (!customerRole) {
    throw new Error("Default role not found");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    displayName,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    passwordHash,
    role: customerRole._id,
  });

  return {
    id: user._id.toString(),
    displayName: user.displayName,
    username: user.username,
    email: user.email,
    role: "customer",
  };
}

export async function findUserByEmail(email) {
  return User.findOne({ email: email.toLowerCase() }).populate("role");
}

export async function findUserByUsername(username) {
  return User.findOne({ username: username.toLowerCase() }).populate("role");
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}