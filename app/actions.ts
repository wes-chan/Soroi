"use server"

import { db } from "@/db"
import { cards } from "@/db/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function toggleOwned(id: string, owned: boolean) {
  await db
    .update(cards)
    .set({ owned, acquiredAt: owned ? new Date() : null })
    .where(eq(cards.id, id))
  revalidatePath("/")
}
