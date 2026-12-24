"use client"

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

import { Textarea } from "@/components/ui/textarea"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { useId, useState } from "react"
import { updateCard } from "@/app/actions"

import type { cards } from "@/db/schema"

type Card = typeof cards.$inferSelect

const CONDITIONS = [
  { value: "", label: "-" },
  { value: "NM", label: "Near Mint (NM)" },
  { value: "LP", label: "Lightly Played (LP)" },
  { value: "MP", label: "Moderately Played (MP)" },
  { value: "HP", label: "Heavily Played (HP)" },
  { value: "DMG", label: "Damaged (DMG)" },
]

export function CardDetails({
  card,
  sets,
  setName,
}: {
  card: Card
  sets: { id: string; name: string }[]
  setName: string
}) {
  const uid = useId()

  const [open, setOpen] = useState(false)
  async function handleSubmit(formData: FormData) {
    await updateCard(formData)
    setOpen(false);


  }
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="flex-1 cursor-pointer py-1 text-left">
        {card.variant}
        <span className="ml-2 text-xs">{card.cardNumber}</span>
      </DrawerTrigger>

      <DrawerContent>
        <form className="space-y-4 px-4" action={handleSubmit}>
          <input type="hidden" name="id" value={card.id} />
          <DrawerHeader>
            <DrawerTitle>
              {card.name}
              {card.variant && ` - ${card.variant}`}
            </DrawerTitle>

            <DrawerDescription>{setName}</DrawerDescription>
          </DrawerHeader>

          <Field>
            <FieldLabel htmlFor={`${uid}-setId`}>Set</FieldLabel>
            <select
              name="setId"
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              id={`${uid}-setId`}
              defaultValue={card.setId}
            >
              {sets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name}
                </option>
              ))}
            </select>
          </Field>

          <Field>
            <FieldLabel htmlFor={`${uid}-name`}>Name</FieldLabel>
            <Input
              id={`${uid}-name`}
              name="name"
              defaultValue={card.name}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor={`${uid}-variant`}>Variant</FieldLabel>
              <Input
                id={`${uid}-variant`}
                name="variant"
                defaultValue={card.variant ?? ""}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={`${uid}-cardNumber`}>Card Number</FieldLabel>
              <Input
                id={`${uid}-cardNumber`}
                name="cardNumber"
                defaultValue={card.cardNumber ?? ""}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 items-end gap-4">
            <Field orientation="horizontal" className="h-9">
              <input
                id={`${uid}-owned`}
                name="owned"
                type="checkbox"
                defaultChecked={card.owned}
                className="size-4 accent-owned"
              />
              <FieldLabel htmlFor={`${uid}-owned`}>Owned</FieldLabel>
            </Field>
            <Field>
              <FieldLabel htmlFor={`${uid}-acquiredAt`}>Acquired</FieldLabel>
              <Input
                id={`${uid}-acquiredAt`}
                name="acquiredAt"
                type="date"
                defaultValue={
                  card.acquiredAt
                    ? card.acquiredAt.toLocaleDateString("en-CA", {
                        timeZone: "Australia/Sydney",
                      })
                    : ""
                }
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor={`${uid}-paidPrice`}>Paid Price</FieldLabel>
              <Input
                id={`${uid}-paidPrice`}
                name="paidPrice"
                defaultValue={card.paidPrice ?? ""}
                type="number"
                step="0.01"
                inputMode="decimal"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={`${uid}-condition`}>Condition</FieldLabel>
              <select
                id={`${uid}-condition`}
                name="condition"
                defaultValue={card.condition ?? ""}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              >
                {CONDITIONS.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor={`${uid}-notes`}>Notes</FieldLabel>
            <Textarea
              id={`${uid}-notes`}
              name="notes"
              defaultValue={card.notes ?? ""}
              rows={4}
              placeholder="Where you got it, condition details…"
            />
          </Field>

          <DrawerFooter className="px-0">
            <Button type="submit">Save</Button>
            <DrawerClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
