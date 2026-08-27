import { eq } from "drizzle-orm";
import { db } from "@/db";
import { syncQueue } from "@/db/schema";
import { json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * Offline-first PWA sync queue (deferred).
 * Accepts queued mutations from the service worker and stores them for later processing.
 */
export async function GET() {
  const rows = await db.select().from(syncQueue);
  return json({
    pending: rows.filter((row) => !row.synced).length,
    items: rows,
  });
}

export async function POST(request: Request) {
  const body = await readJson<{
    action?: string;
    payload?: Record<string, unknown>;
    items?: Array<{ action: string; payload: Record<string, unknown> }>;
  }>(request);

  const items = body.items ?? (body.action && body.payload ? [{ action: body.action, payload: body.payload }] : []);

  if (items.length === 0) {
    return json({ ok: true, queued: 0 });
  }

  const inserted = await db
    .insert(syncQueue)
    .values(items.map((item) => ({ action: item.action, payload: item.payload })))
    .returning();

  // TODO: apply queued mutations to food/workout/habit tables and mark synced
  return json({ ok: true, queued: inserted.length, items: inserted });
}

export async function PATCH(request: Request) {
  const body = await readJson<{ id?: number; synced?: boolean }>(request);
  if (!body.id) {
    return json({ error: "id is required" }, 400);
  }

  const updated = await db
    .update(syncQueue)
    .set({ synced: body.synced ?? true })
    .where(eq(syncQueue.id, body.id))
    .returning();

  return json({ item: updated[0] ?? null });
}
