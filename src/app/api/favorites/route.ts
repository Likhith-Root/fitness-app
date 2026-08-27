import { desc } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { badRequest, json, readJson } from "@/lib/http";
import { serializeFavorite } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(favorites).orderBy(desc(favorites.createdAt));
  return json({ favorites: rows.map(serializeFavorite) });
}

export async function POST(request: Request) {
  const body = await readJson<{
    type?: string;
    label?: string;
    payload_json?: Record<string, unknown>;
  }>(request);

  const type = body.type === "workout" ? "workout" : body.type === "food" ? "food" : null;
  const label = body.label?.trim();
  if (!type) {
    return badRequest("type must be food or workout");
  }
  if (!label) {
    return badRequest("label is required");
  }
  if (!body.payload_json || typeof body.payload_json !== "object") {
    return badRequest("payload_json is required");
  }

  const inserted = await db
    .insert(favorites)
    .values({
      type,
      label,
      payloadJson: body.payload_json,
    })
    .returning();

  return json({ favorite: serializeFavorite(inserted[0]) }, 201);
}
