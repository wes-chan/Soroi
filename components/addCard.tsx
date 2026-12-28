"use client"

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { useState } from "react"
import { addCard } from "@/app/actions"
import { PlusIcon } from "lucide-react"
import { VARIANT_OPTIONS } from "@/lib/sort"

type AddCardProps = {
  sets: { id: string; name: string }[]
  collectionId: string
}

export function AddCard({ sets, collectionId }: AddCardProps) {
  const defaultSet = sets[0]?.id ?? "new"
  const [open, setOpen] = useState(false)
  const [selectedSet, setSelectedSet] = useState(defaultSet)

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) setSelectedSet(defaultSet)
  }

  async function handleSubmit(formData: FormData) {
    await addCard(formData)
    handleOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Add
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Add Card</DrawerTitle>
        </DrawerHeader>

        <form action={handleSubmit} className="space-y-4 px-4">
          <input type="hidden" name="collectionId" value={collectionId} />
          <Field>
            <FieldLabel htmlFor="setId">Set</FieldLabel>
            <select
              id="setId"
              name="setId"
              required
              value={selectedSet}
              className="h-9 w-full rounded-full border bg-background px-3 text-sm"
              onChange={(e) => setSelectedSet(e.target.value)}
            >
              {sets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name}
                </option>
              ))}

              <option value="new">+ New set...</option>
            </select>
          </Field>
          {selectedSet === "new" && (
            <Field>
              <FieldLabel htmlFor="newSetName">New set name</FieldLabel>
              <Input
                id="newSetName"
                name="newSetName"
                placeholder="e.g. Destined Rivals"
                required
              />
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" name="name" placeholder="Psyduck" required />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="variant">Variant</FieldLabel>
              <Input id="variant" name="variant" list="variant-options" autoComplete="off" />

              <datalist id="variant-options">
                {VARIANT_OPTIONS.map((v)=> (
                  <option key={v} value={v}/>
                ))}
              </datalist>


            </Field>

            <Field>
              <FieldLabel htmlFor="cardNumber">Card Number</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                  #
                </span>

                <Input id="cardNumber" name="cardNumber" placeholder="32" autoCapitalize="characters" autoCorrect="off" className="pl-7"/>
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-2 items-end gap-3">
            <Field>
              <FieldLabel htmlFor="paidPrice">Price paid</FieldLabel>
              <Input
                id="paidPrice"
                name="paidPrice"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                placeholder="0.00"
              />
            </Field>
            <Field orientation="horizontal" className="h-9">
              <input
                id="owned"
                name="owned"
                type="checkbox"
                className="size-4 accent-owned"
              />
              <FieldLabel htmlFor="owned">Owned</FieldLabel>
            </Field>
          </div>

          <DrawerFooter className="px-0">
            <Button type="submit">Add Card</Button>
            <DrawerClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
