import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

// Registers the auth-related HTTP endpoints (token exchange, etc.).
auth.addHttpRoutes(http);

export default http;
