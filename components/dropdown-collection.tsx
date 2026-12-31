"use client"

import { deleteCollection } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { MoreHorizontalIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { ImportCsv } from "./import-csv"
import { useState } from "react"

type CollectionMenuProps = {
  id: string
  name: string
  slug: string
  cardCount: number
}

export function DropdownCollection({
  id,
  name,
  slug,
  cardCount,
}: CollectionMenuProps) {
  const [importOpen, setImportOpen] = useState(false)

  async function handleDelete() {
    const message = `Delete ${name} and all ${cardCount} cards? This can't be undone.`
    if (!confirm(message)) return
    await deleteCollection(id)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Collection options"
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setImportOpen(true)}>
            Import CSV
          </DropdownMenuItem>

          <DropdownMenuItem render={<a href={`/c/${slug}/export`} />}>
            Export CSV
          </DropdownMenuItem>

          <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
            Delete collection
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ImportCsv
        collectionId={id}
        open={importOpen}
        onOpenChange={setImportOpen}
      />
    </>
  )
}
