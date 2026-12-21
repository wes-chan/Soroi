"use server"

import { db } from "@/db"
import { cards } from "@/db/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"

export async function toggleOwned(id: string, owned: boolean) {
  await db
    .update(cards)
    .set({ owned, acquiredAt: owned ? new Date() : null })
    .where(eq(cards.id, id))
  revalidatePath("/")
}

const emptyToNull = (v: unknown) => typeof v === "string" && v.trim() === "" ? null : v;

const addCardSchema = z.object({
  setId: z.uuid(),
  name: z.string().trim().min(1),
  variant: z.preprocess(emptyToNull, z.string().trim().nullable()),
  cardNumber: z.preprocess(emptyToNull, z.string().trim().nullable()),
  owned: z.preprocess((v) => v === "on", z.boolean()),
  paidPrice: z.preprocess(emptyToNull, z.string().regex(/^\d+(\.\d{1,2})?$/).nullable())

})

export async function addCard(formData: FormData){
  const result = addCardSchema.safeParse(Object.fromEntries(formData));
  if (!result.success){
    console.error(z.treeifyError(result.error));
    return;
  }

  const card = result.data;
  await db.insert(cards).values({
    ...card,
    acquiredAt: card.owned ? new Date(): null,
  })

  revalidatePath("/");
}