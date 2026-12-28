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
import { createCollection } from "@/app/actions"
import { PlusIcon } from "lucide-react"



export function AddCollection() {

  return (
    <Drawer>
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        New
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>New collection</DrawerTitle>
        </DrawerHeader>

        <form action={createCollection} className="space-y-4 px-4">
         

          <Field>
            <FieldLabel htmlFor="collectionName">Name</FieldLabel>
            <Input id="collectionName" name="name" placeholder="e.g. Psyduck" required />
          </Field>

        

          <DrawerFooter className="px-0">
            <Button type="submit">Create</Button>
            <DrawerClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
