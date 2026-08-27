import { eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { json, notFound } from "@/lib/http";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const favoriteId = Number(id);
  if (!Number.isInteger(favoriteId)) {
    return notFound("Invalid favorite id");
  }

  const deleted = await db.delete(favorites).where(eq(favorites.id, favoriteId)).returning();
  if (!deleted[0]) {
    return notFound("Favorite not found");
  }

  return json({ ok: true });
}
