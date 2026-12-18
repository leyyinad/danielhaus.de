import type { RequestHandler } from "@sveltejs/kit";

// Health-Endpoint für die Kubernetes-Probes (startup/liveness/readiness).
// Hinweis: Server-Routen erben das `trailingSlash` der Layouts nicht
// (Default hier: "never"), /health funktioniert also ohne Trailing-Slash.
export const GET: RequestHandler = () => Response.json({ status: "ok" });
