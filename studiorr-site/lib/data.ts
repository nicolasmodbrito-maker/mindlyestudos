import "server-only";
import { randomUUID } from "node:crypto";
import { query, queryOne } from "./db";
import { DEFAULT_SETTINGS, type Settings } from "./settings-defaults";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export const ACTIVE_STATUSES: BookingStatus[] = ["pending", "confirmed"];

export type Service = {
  id: number;
  category: string;
  name: string;
  description: string;
  duration_min: number;
  price_cents: number | null;
  active: boolean;
  sort: number;
};

export type Booking = {
  id: string;
  service_id: number | null;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  notes: string;
  internal_notes: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  source: string;
  price_cents: number | null;
  google_event_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Block = { id: number; start_at: string; end_at: string; reason: string };

function iso(v: unknown) {
  return v instanceof Date ? v.toISOString() : String(v);
}

function mapBooking(r: Record<string, unknown>): Booking {
  return {
    ...(r as unknown as Booking),
    start_at: iso(r.start_at),
    end_at: iso(r.end_at),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
    price_cents: r.price_cents == null ? null : Number(r.price_cents),
    service_id: r.service_id == null ? null : Number(r.service_id),
  };
}

function mapBlock(r: Record<string, unknown>): Block {
  return { id: Number(r.id), reason: String(r.reason ?? ""), start_at: iso(r.start_at), end_at: iso(r.end_at) };
}

export { normalizePhone, formatPhone } from "./phone";

/* ------------------------------------------------------------------ settings */

export async function getSettings(): Promise<Settings> {
  const rows = await query<{ key: string; value: unknown }>("SELECT key, value FROM settings WHERE key = ANY($1)", [
    ["hours", "rules"],
  ]);
  const map = Object.fromEntries(rows.map((r) => [r.key, typeof r.value === "string" ? JSON.parse(r.value) : r.value]));
  return {
    hours: { ...DEFAULT_SETTINGS.hours, ...(map.hours ?? {}) },
    rules: { ...DEFAULT_SETTINGS.rules, ...(map.rules ?? {}) },
  };
}

export async function getSetting<T>(key: string): Promise<T | null> {
  const row = await queryOne<{ value: unknown }>("SELECT value FROM settings WHERE key = $1", [key]);
  if (!row) return null;
  return (typeof row.value === "string" ? JSON.parse(row.value) : row.value) as T;
}

export async function setSetting(key: string, value: unknown) {
  await query(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [key, JSON.stringify(value)],
  );
}

export async function deleteSetting(key: string) {
  await query("DELETE FROM settings WHERE key = $1", [key]);
}

/* ------------------------------------------------------------------ services */

function mapService(r: Record<string, unknown>): Service {
  return {
    id: Number(r.id),
    category: String(r.category),
    name: String(r.name),
    description: String(r.description ?? ""),
    duration_min: Number(r.duration_min),
    price_cents: r.price_cents == null ? null : Number(r.price_cents),
    active: Boolean(r.active),
    sort: Number(r.sort),
  };
}

export async function listServices(opts: { activeOnly?: boolean } = {}) {
  const rows = await query(
    `SELECT * FROM services ${opts.activeOnly ? "WHERE active = TRUE" : ""} ORDER BY sort ASC, id ASC`,
  );
  return rows.map(mapService);
}

export async function getService(id: number) {
  const r = await queryOne("SELECT * FROM services WHERE id = $1", [id]);
  return r ? mapService(r) : null;
}

export async function saveService(input: Omit<Service, "id" | "sort"> & { id?: number; sort?: number }) {
  if (input.id) {
    await query(
      `UPDATE services SET category=$2, name=$3, description=$4, duration_min=$5, price_cents=$6, active=$7 WHERE id=$1`,
      [input.id, input.category, input.name, input.description, input.duration_min, input.price_cents, input.active],
    );
    return input.id;
  }
  const max = await queryOne<{ m: number | null }>("SELECT MAX(sort) AS m FROM services");
  const r = await queryOne<{ id: number }>(
    `INSERT INTO services (category, name, description, duration_min, price_cents, active, sort)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [
      input.category,
      input.name,
      input.description,
      input.duration_min,
      input.price_cents,
      input.active,
      Number(max?.m ?? 0) + 1,
    ],
  );
  return Number(r!.id);
}

export async function deleteService(id: number) {
  await query("DELETE FROM services WHERE id = $1", [id]);
}

/* ------------------------------------------------------------------ bookings */

export async function getBooking(id: string) {
  const r = await queryOne("SELECT * FROM bookings WHERE id = $1", [id]);
  return r ? mapBooking(r) : null;
}

export async function listBookings(
  opts: {
    from?: Date;
    to?: Date;
    status?: BookingStatus[];
    q?: string;
    phone?: string;
    limit?: number;
    order?: "asc" | "desc";
    createdAfter?: Date;
  } = {},
) {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, v: unknown) => {
    params.push(v);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (opts.from) add("end_at > ?", opts.from.toISOString());
  if (opts.to) add("start_at < ?", opts.to.toISOString());
  if (opts.status?.length) add("status = ANY(?)", opts.status);
  if (opts.phone) add("customer_phone = ?", opts.phone);
  if (opts.createdAfter) add("created_at > ?", opts.createdAfter.toISOString());
  if (opts.q) {
    params.push(`%${opts.q.toLowerCase()}%`);
    const i = params.length;
    where.push(`(LOWER(customer_name) LIKE $${i} OR customer_phone LIKE $${i} OR LOWER(service_name) LIKE $${i})`);
  }
  const sql = `SELECT * FROM bookings ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY start_at ${opts.order === "desc" ? "DESC" : "ASC"} ${opts.limit ? `LIMIT ${Math.floor(opts.limit)}` : ""}`;
  const rows = await query(sql, params);
  return rows.map(mapBooking);
}

export async function createBooking(input: {
  serviceId: number | null;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
  internalNotes?: string;
  start: Date;
  end: Date;
  status: BookingStatus;
  source: string;
  priceCents?: number | null;
}) {
  const id = randomUUID();
  const row = await queryOne(
    `INSERT INTO bookings (id, service_id, service_name, customer_name, customer_phone, notes, internal_notes, start_at, end_at, status, source, price_cents)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      id,
      input.serviceId,
      input.serviceName,
      input.customerName,
      input.customerPhone,
      input.notes ?? "",
      input.internalNotes ?? "",
      input.start.toISOString(),
      input.end.toISOString(),
      input.status,
      input.source,
      input.priceCents ?? null,
    ],
  );
  await upsertCustomer(input.customerPhone, input.customerName);
  return mapBooking(row!);
}

export async function updateBooking(
  id: string,
  patch: Partial<{
    service_id: number | null;
    service_name: string;
    customer_name: string;
    customer_phone: string;
    notes: string;
    internal_notes: string;
    start_at: string;
    end_at: string;
    status: BookingStatus;
    price_cents: number | null;
    google_event_id: string | null;
  }>,
) {
  const keys = Object.keys(patch) as (keyof typeof patch)[];
  if (!keys.length) return getBooking(id);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`);
  const row = await queryOne(
    `UPDATE bookings SET ${sets.join(", ")}, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [id, ...keys.map((k) => patch[k])],
  );
  return row ? mapBooking(row) : null;
}

export async function deleteBooking(id: string) {
  await query("DELETE FROM bookings WHERE id = $1", [id]);
}

/* ------------------------------------------------------------------ blocks */

export async function listBlocks(from: Date, to: Date) {
  const rows = await query("SELECT * FROM blocks WHERE end_at > $1 AND start_at < $2 ORDER BY start_at", [
    from.toISOString(),
    to.toISOString(),
  ]);
  return rows.map(mapBlock);
}

export async function listUpcomingBlocks(limit = 30) {
  const rows = await query("SELECT * FROM blocks WHERE end_at > NOW() ORDER BY start_at LIMIT $1", [limit]);
  return rows.map(mapBlock);
}

export async function createBlock(start: Date, end: Date, reason: string) {
  const row = await queryOne("INSERT INTO blocks (start_at, end_at, reason) VALUES ($1,$2,$3) RETURNING *", [
    start.toISOString(),
    end.toISOString(),
    reason,
  ]);
  return mapBlock(row!);
}

export async function deleteBlock(id: number) {
  await query("DELETE FROM blocks WHERE id = $1", [id]);
}

/* ------------------------------------------------------------------ customers */

export async function upsertCustomer(phone: string, name: string) {
  await query(
    `INSERT INTO customers (phone, name) VALUES ($1, $2)
     ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name, updated_at = NOW()`,
    [phone, name],
  );
}

export async function updateCustomerNotes(phone: string, notes: string) {
  await query("UPDATE customers SET notes = $2, updated_at = NOW() WHERE phone = $1", [phone, notes]);
}

export type CustomerRow = {
  phone: string;
  name: string;
  notes: string;
  visits: number;
  upcoming: number;
  cancelled: number;
  last_visit: string | null;
  next_visit: string | null;
  first_seen: string;
};

export async function listCustomers(q?: string) {
  const params: unknown[] = [];
  let where = "";
  if (q) {
    params.push(`%${q.toLowerCase()}%`);
    where = "WHERE LOWER(c.name) LIKE $1 OR c.phone LIKE $1";
  }
  const rows = await query(
    `SELECT c.phone, c.name, c.notes, c.created_at AS first_seen,
      COUNT(b.id) FILTER (WHERE b.status = 'completed' OR (b.status = 'confirmed' AND b.start_at < NOW()))::int AS visits,
      COUNT(b.id) FILTER (WHERE b.status IN ('pending','confirmed') AND b.start_at >= NOW())::int AS upcoming,
      COUNT(b.id) FILTER (WHERE b.status IN ('cancelled','no_show'))::int AS cancelled,
      MAX(b.start_at) FILTER (WHERE b.start_at < NOW() AND b.status NOT IN ('cancelled')) AS last_visit,
      MIN(b.start_at) FILTER (WHERE b.start_at >= NOW() AND b.status IN ('pending','confirmed')) AS next_visit
     FROM customers c LEFT JOIN bookings b ON b.customer_phone = c.phone
     ${where}
     GROUP BY c.phone, c.name, c.notes, c.created_at
     ORDER BY COALESCE(MAX(b.start_at), c.created_at) DESC`,
    params,
  );
  return rows.map((r) => ({
    phone: String(r.phone),
    name: String(r.name),
    notes: String(r.notes ?? ""),
    visits: Number(r.visits ?? 0),
    upcoming: Number(r.upcoming ?? 0),
    cancelled: Number(r.cancelled ?? 0),
    last_visit: r.last_visit ? iso(r.last_visit) : null,
    next_visit: r.next_visit ? iso(r.next_visit) : null,
    first_seen: iso(r.first_seen),
  })) as CustomerRow[];
}

/* ------------------------------------------------------------------ push */

export type PushSub = { endpoint: string; p256dh: string; auth: string };

export async function savePushSubscription(sub: PushSub, userAgent: string) {
  await query(
    `INSERT INTO push_subscriptions (endpoint, p256dh, auth, user_agent) VALUES ($1,$2,$3,$4)
     ON CONFLICT (endpoint) DO UPDATE SET p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, user_agent = EXCLUDED.user_agent`,
    [sub.endpoint, sub.p256dh, sub.auth, userAgent.slice(0, 300)],
  );
}

export async function deletePushSubscription(endpoint: string) {
  await query("DELETE FROM push_subscriptions WHERE endpoint = $1", [endpoint]);
}

export async function listPushSubscriptions() {
  return query<PushSub & { user_agent: string; created_at: string }>(
    "SELECT endpoint, p256dh, auth, user_agent, created_at FROM push_subscriptions ORDER BY created_at DESC",
  );
}

/* ------------------------------------------------------------------ activity */

export async function logActivity(kind: string, message: string, bookingId?: string | null) {
  await query("INSERT INTO activity (kind, message, booking_id) VALUES ($1,$2,$3)", [kind, message, bookingId ?? null]);
}

export async function listActivity(limit = 15) {
  const rows = await query("SELECT * FROM activity ORDER BY created_at DESC LIMIT $1", [limit]);
  return rows.map((r) => ({
    id: Number(r.id),
    kind: String(r.kind),
    message: String(r.message),
    booking_id: r.booking_id ? String(r.booking_id) : null,
    created_at: iso(r.created_at),
  }));
}
