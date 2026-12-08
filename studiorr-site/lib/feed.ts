import "server-only";
import { createHmac } from "node:crypto";
import { sessionSecret } from "./secrets";

/** Token estável (derivado do SESSION_SECRET) para a URL privada da agenda .ics. */
export function feedToken() {
  return createHmac("sha256", sessionSecret()).update("ics-feed-v1").digest("base64url").slice(0, 32);
}
