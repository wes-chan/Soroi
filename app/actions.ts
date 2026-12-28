"use server"

import { db } from "@/db"
import { cards, sets } from "@/db/schema"
import { requiresOwner } from "@/lib/auth/owner"
import { desc, eq, notExists } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"

export async function toggleOwned(id: string, owned: boolean) {
  await requiresOwner()
  await db
    .update(cards)
    .set({ owned, acquiredAt: owned ? new Date() : null })
    .where(eq(cards.id, id))
  revalidatePath("/", "layout")
}

const emptyToNull = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? null : v

const addCardSchema = z.object({
  setId: z.union([z.uuid(), z.literal("new")]),
  collectionId: z.uuid(),
  newSetName: z.preprocess(
    emptyToNull,
    z.string().trim().nullable().optional()
  ),

  name: z.string().trim().min(1),
  variant: z.preprocess(emptyToNull, z.string().trim().nullable()),
  cardNumber: z.preprocess(emptyToNull, z.string().trim().nullable()),
  owned: z.preprocess((v) => v === "on", z.boolean()),
  paidPrice: z.preprocess(
    emptyToNull,
    z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/)
      .nullable()
  ),
})

const updateCardSchema = addCardSchema
  .omit({ newSetName: true, collectionId: true })

  .extend({
    id: z.uuid(),
    condition: z.preprocess(
      emptyToNull,
      z.enum(["NM", "LP", "MP", "HP", "DMG"]).nullable()
    ),
    notes: z.preprocess(emptyToNull, z.string().trim().nullable()),
    acquiredAt: z.preprocess(
      (v) => (typeof v === "string" && v !== "" ? new Date(v) : null),
      z.date().nullable()
    ),
  })

export async function addCard(formData: FormData) {
  await requiresOwner()
  const result = addCardSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) {
    console.error(z.treeifyError(result.error))
    return
  }

  const { setId, newSetName, collectionId, ...card } = result.data
  let finalSetId = setId

  if (setId === "new") {
    if (!newSetName) return

    const [last] = await db
      .select({ sortOrder: sets.sortOrder })
      .from(sets)
      .where(eq(sets.collectionId, collectionId))
      .orderBy(desc(sets.sortOrder))
      .limit(1)

    const [created] = await db
      .insert(sets)
      .values({
        name: newSetName,
        collectionId,
        sortOrder: (last?.sortOrder ?? 0) + 10,
      })
      .returning({ id: sets.id })

    finalSetId = created.id
  }

  await db.insert(cards).values({
    ...card,
    setId: finalSetId,

    acquiredAt: card.owned ? new Date() : null,
  })

  revalidatePath("/", "layout")
}

export async function updateCard(formData: FormData) {
  await requiresOwner()
  const result = updateCardSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) {
    console.error(z.treeifyError(result.error))
    return
  }

  const { id, ...card } = result.data
  await db
    .update(cards)
    .set({
      ...card,
      acquiredAt: card.owned ? (card.acquiredAt ?? new Date()) : null,
    })
    .where(eq(cards.id, id))

  await deleteEmptySets()

  revalidatePath("/", "layout")
}

export async function deleteCard(id: string) {
  await requiresOwner()
  await db.delete(cards).where(eq(cards.id, id))

  await deleteEmptySets()
  revalidatePath("/", "layout")
}

async function deleteEmptySets() {
  await db
    .delete(sets)
    .where(notExists(db.select().from(cards).where(eq(cards.setId, sets.id))))
}
