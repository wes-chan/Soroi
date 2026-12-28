"use client"

import { cn } from "@/lib/utils"
import { toggleOwned } from "@/app/actions"
import { useOptimistic, useTransition } from "react"

type OwnedToggleProps = {
  id: string
  owned: boolean
}

export function OwnedToggle({ id, owned }: OwnedToggleProps) {
    const [shownOwned, setShownOwned ] = useOptimistic(owned);
    const [isPending, startTransition] = useTransition()

  async function handleToggle() {
     const next = !shownOwned

    startTransition(async () => {
        setShownOwned(next)
       await toggleOwned(id, next)
    })

    
  }
  return (
    <button
      type="button"
      onClick={handleToggle}
      className={cn(
        "w-12 cursor-pointer rounded-full py-0.5 text-xs font-semibold hover:scale-102 active:scale-95 transition-scale duration-75 touch-manipulation select-none ",
        owned
          ? "bg-owned text-owned-foreground"
          : "bg-missing text-missing-foreground",
          isPending && "transition-opacity opacity-70"
      )}
    >
      {shownOwned ? "Yes" : "No"}
    </button>
  )
}
