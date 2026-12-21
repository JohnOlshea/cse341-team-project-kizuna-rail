import express from "express";
import session from "express-session";
import Path from "path";
import { fileURLToPath } from "url";
import pkg from "./package.json" with { type: "json" };
import globalMiddleware from "./src/middleware/global.js";
import { loadSessionUser } from "./src/middleware/auth.js";
import ejsRoutes from "./src/routes/ejs-routes.js";
import apiRoutes from "./src/routes/api-routes.js";
import { specs, swaggerUi } from "./src/docs/swagger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = Path.dirname(__filename);

const app = express();

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
  throw new Error("SESSION_SECRET is required.");
}

app.use((req, res, next) => {
  res.locals.appVersion = pkg.version;
  next();
});

app.use(express.static(Path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", Path.join(__dirname, "src/views"));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(globalMiddleware);

// Session BEFORE routes that use req.session / req.user
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: { maxAge: 60 * 60 * 1000 },
}));
app.use(loadSessionUser);

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// EJS pages first, then API
app.use("/", ejsRoutes);
app.use("/api", apiRoutes);

app.use((req, res, next) => {
  const err = new Error("Page Not Found");
  err.status = 404;
  next(err);
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const template = status === 404 ? "404" : "500";
  const context = {
    title: status === 404 ? "Page Not Found" : "Server Error",
    error: err.message,
    stack: err.stack,
  };

  return res.status(status).render(`errors/${template}`, context);
});

export default app;