"use server"

import { db } from "@/db"
import { cards, collections, sets } from "@/db/schema"
import { requiresOwner } from "@/lib/auth/owner"
import { desc, eq, inArray, notExists, and } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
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

// Schemas

const addCardSchema = z.object({
  setId: z.union([z.uuid(), z.literal("new")]),
  collectionId: z.uuid(),
  newSetName: z.preprocess(
    emptyToNull,
    z.string().trim().nullable().optional()
  ),

  name: z.string().trim().min(1),
  variant: z.preprocess(emptyToNull, z.string().trim().nullable()),
  cardNumber: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .transform((v) => `#${v.replace(/^#\s*/, "")}`)
      .nullable()
  ),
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
    setId: z.uuid(),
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

const createCollectionSchema = z.object({
  name: z.string().trim().min(1),
})

const importRowSchema = addCardSchema
  .omit({ setId: true, collectionId: true, newSetName: true })
  .extend({
    set: z.string().trim().min(1),
    owned: z.stringbool({
      truthy: ["yes", "y", "true", "1", "✓", "owned"],
      falsy: ["no", "n", "false", "0", "", "missing"],
    }),
    condition: z.preprocess(
      (v) =>
        typeof v === "string" && v.trim() !== ""
          ? v.trim().toUpperCase()
          : null,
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

export async function createCollection(formData: FormData) {
  await requiresOwner()
  const result = createCollectionSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) {
    console.error(z.treeifyError(result.error))
    return
  }

  const { name } = result.data

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  if (!slug) return

  await db
    .insert(collections)
    .values({ name, slug })
    .onConflictDoNothing({ target: collections.slug })

  revalidatePath("/", "layout")
  redirect(`/c/${slug}`)
}

export async function deleteCollection(id: string) {
  await requiresOwner()
  if (!z.uuid().safeParse(id).success) return

  await db.delete(collections).where(eq(collections.id, id))

  revalidatePath("/", "layout")
  redirect("/")
}

export async function duplicateCard(id: string) {
  await requiresOwner()
  if (!z.uuid().safeParse(id).success) return

  const [original] = await db
    .select()
    .from(cards)
    .where(eq(cards.id, id))
    .limit(1)

  if (!original) return

  await db.insert(cards).values({
    setId: original.setId,
    name: original.name,
    cardNumber: original.cardNumber,
  })

  revalidatePath("/", "layout")
}

export async function importCards(collectionId: string, rows: unknown[]) {
  await requiresOwner()
  if (!z.uuid().safeParse(collectionId).success) return

  const result = z.array(importRowSchema).safeParse(rows)

  if (!result.success) return

  const validRows = result.data

  if (validRows.length === 0) return {imported: 0}

  const setNames = [...new Set(validRows.map((row) => row.set))]

  await db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: sets.id, name: sets.name })
      .from(sets)
      .where(
        and(eq(sets.collectionId, collectionId), inArray(sets.name, setNames))
      )

    const setIdByName = new Map(existing.map((set) => [set.name, set.id]))

    const [last] = await tx
      .select({ sortOrder: sets.sortOrder })
      .from(sets)
      .where(eq(sets.collectionId, collectionId))
      .orderBy(desc(sets.sortOrder))
      .limit(1)

    let nextSortOrder = last?.sortOrder ?? 0;

    for (const name of setNames){
      if (setIdByName.has(name)) continue;
      
      nextSortOrder += 10;
      
      const [created] = await tx.insert(sets).values({name, collectionId, sortOrder: nextSortOrder}).returning({id: sets.id});

      setIdByName.set(name, created.id);

    }

    const cardRows = validRows.map(({set, ...card}) => ({
      ...card,
      setId: setIdByName.get(set)!,
      acquiredAt: card.acquiredAt ?? (card.owned ? new Date() : null),
    }))

    await tx.insert(cards).values(cardRows);
  })


  revalidatePath("/", "layout")
  return { imported: validRows.length }

}
