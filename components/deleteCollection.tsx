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

type DeleteCollectionProps = {
  id: string
  name: string
  cardCount: number
}

export function DeleteCollection({
  id,
  name,
  cardCount,
}: DeleteCollectionProps) {
  async function handleDelete() {
    const message = `Delete ${name} and all ${cardCount} cards? This can't be undone.`
    if (!confirm(message)) return
    await deleteCollection(id)
  }

  return (


    <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Collection options"/>}>
        <MoreHorizontalIcon />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
            <DropdownMenuItem className="text-destructive" onClick={handleDelete}>Delete collection</DropdownMenuItem>
        </DropdownMenuContent>

      
    </DropdownMenu>

  
  )
}
