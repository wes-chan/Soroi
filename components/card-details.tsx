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
import { updateCard, deleteCard, duplicateCard } from "@/app/actions"

import type { cards } from "@/db/schema"
import { VARIANT_OPTIONS } from "@/lib/sort"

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
  owner,
}: {
  card: Card
  sets: { id: string; name: string }[]
  setName: string
  owner: boolean
}) {
  const uid = useId()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  async function handleSubmit(formData: FormData) {
    await updateCard(formData)
    handleOpenChange(false)
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) setEditing(false)
  }

  async function handleDelete() {
    if (!confirm("Delete this card? This can't be undone")) return
    await deleteCard(card.id)
    handleOpenChange(false)
  }

    async function handleDuplicate() {
    await duplicateCard(card.id);
    handleOpenChange(false)
  }
  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger className="grid flex-1 cursor-pointer grid-cols-[2.5rem_1fr] gap-2 items-baseline py-1 text-left">
        <span className="truncate text-xs text-muted-foreground">
          {card.cardNumber ?? "-"}
        </span>
        <span className="truncate">{card.variant ?? card.name}</span>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {card.name}
            {card.variant && ` - ${card.variant}`}
          </DrawerTitle>

          <DrawerDescription>{setName}</DrawerDescription>
        </DrawerHeader>

        {!editing ? (
          <>
            <dl className="my-3 divide-y px-4 text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">Acquired</dt>
                <dd>
                  {card.acquiredAt
                    ? card.acquiredAt.toLocaleDateString("en-AU", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "Australia/Sydney",
                      })
                    : "-"}
                </dd>
              </div>

              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">Price Paid</dt>
                <dd>
                  {card.paidPrice
                    ? `$${Number(card.paidPrice).toFixed(2)}`
                    : "-"}
                </dd>
              </div>

              <div className="flex justify-between py-3">
                <dt className="text-muted-foreground">Condition</dt>
                <dd>{card.condition ?? "-"}</dd>
              </div>

              {card.notes && (
                <div className="py-3">
                  <dt className="mb-1 text-muted-foreground">Notes</dt>
                  <dd className="whitespace-pre-wrap">{card.notes}</dd>
                </div>
              )}
            </dl>

            <DrawerFooter>
              {owner && <Button onClick={() => setEditing(true)}>Edit</Button>}
              <DrawerClose render={<Button variant="outline" />}>
                Close
              </DrawerClose>
            </DrawerFooter>
          </>
        ) : (
          <form action={handleSubmit}>
            <input type="hidden" name="id" value={card.id} />

            <div className="max-h-[55vh] space-y-4 overflow-y-auto px-4 pb-2">
              <Field>
                <FieldLabel htmlFor={`${uid}-setId`}>Set</FieldLabel>
                <select
                  name="setId"
                  className="h-9 w-full rounded-full border bg-background px-3 text-base sm:text-sm"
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
                    list={`${uid}-variant-options`}
                    autoComplete="off"
                    defaultValue={card.variant ?? ""}
                  />

                  <datalist id={`${uid}-variant-options`}>
                    {VARIANT_OPTIONS.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </Field>

                <Field>
                  <FieldLabel htmlFor={`${uid}-cardNumber`}>
                    Card Number
                  </FieldLabel>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                      #
                    </span>
                    <Input
                      id={`${uid}-cardNumber`}
                      name="cardNumber"
                      defaultValue={card.cardNumber?.replace(/^#/, "") ?? ""}
                      autoCapitalize="characters"
                      autoCorrect="off"
                      className="pl-7"
                    />
                  </div>
                </Field>
              </div>

              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-4">
                <Field orientation="horizontal" className="h-9 w-auto">
                  <input
                    id={`${uid}-owned`}
                    name="owned"
                    type="checkbox"
                    defaultChecked={card.owned}
                    className="size-5 accent-owned"
                  />
                  <FieldLabel htmlFor={`${uid}-owned`}>Owned</FieldLabel>
                </Field>
                <Field className="min-w-0">
                  <FieldLabel htmlFor={`${uid}-acquiredAt`}>
                    Acquired
                  </FieldLabel>
                  <Input
                    id={`${uid}-acquiredAt`}
                    name="acquiredAt"
                    type="date"
                    className="min-w-0 appearance-none"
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
                  <FieldLabel htmlFor={`${uid}-paidPrice`}>
                    Paid Price
                  </FieldLabel>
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
                  <FieldLabel htmlFor={`${uid}-condition`}>
                    Condition
                  </FieldLabel>
                  <select
                    id={`${uid}-condition`}
                    name="condition"
                    defaultValue={card.condition ?? ""}
                    className="h-9 w-full rounded-full border bg-background px-3 text-base sm:text-sm"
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
              <div className="flex justify-between">
              <Button
                type="button"
                variant="ghost"
                className="mt-1 p-0 text-missing"
                onClick={handleDelete}
              >
                Delete card
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="mt-1 p-0 "
                onClick={handleDuplicate}
              >
               Duplicate card
              </Button>
              </div>
            </div>
            <DrawerFooter>
              <Button type="submit">Save</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(false)}
              >
                Back
              </Button>
            </DrawerFooter>
          </form>
        )}
      </DrawerContent>
    </Drawer>
  )
}
