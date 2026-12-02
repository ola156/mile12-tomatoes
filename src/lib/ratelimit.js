import crypto from "node:crypto";
import { headers } from "next/headers";
import sql from "./db";

async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") || "unknown";
}

function hashIp(ip) {
  return crypto
    .createHmac("sha256", process.env.SESSION_SECRET || "dev-secret")
    .update(ip)
    .digest("hex")
    .slice(0, 32);
}

// Returns true when this IP has used up its allowance.
// Otherwise it records this attempt and returns false.
export async function isRateLimited(scope, max, windowSeconds) {
  const key = hashIp(await getClientIp());

  const rows = await sql`
    select count(*)::int as n
    from rate_limits
    where scope = ${scope}
      and key = ${key}
      and created_at > now() - (${windowSeconds}::int * interval '1 second')
  `;

  if (rows[0].n >= max) return true;

  await sql`insert into rate_limits (scope, key) values (${scope}, ${key})`;
  await sql`delete from rate_limits where created_at < now() - interval '1 day'`;
  return false;
}
