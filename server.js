import dotenv from "dotenv";
dotenv.config();
import express from "express";
import morgan from "morgan";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import adminUserRoutes from "./routes/adminUsers.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(morgan("dev"));
app.use(cors());
app.use(express.json({ limit: "5mb" }));

connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/admin/users", adminUserRoutes);

app.get("/", (req, res) => res.json({ ok: true }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server listening on ${PORT}`));

/*
README (auth-system-summary)
*/

// Quick notes:
// - This system uses access + refresh tokens (rotation on refresh).
// - Refresh tokens stored in DB to allow revocation & rotation. For increased security, tie refresh tokens to IPs / user agents and notify on reuse.
// - Permissions can be assigned per user as strings; use user.hasPermission('approve_batch') in controllers.
// - Admin endpoints allow user management (create/update/status). For production, add audit logging for all admin actions.

/*
Next steps I can do for you immediately if you want:
- Wire this into the existing project (replace previous auth files).
- Add unit & integration tests for auth flows.
- Add Swagger / OpenAPI docs for these endpoints.
- Add password reset (email) flow and OTP via SMS for vendor/manufacturer onboarding.
- Add rate-limiting for login endpoints and account lockout after repeated failures.
*/
