"use client"

import type { cards, sets } from "@/db/schema"

import { OwnedToggle } from "./owned"
import { useState } from "react"
import { Button } from "./ui/button"
import { CardDetails } from "./card-details"
import { AddCard } from "./addCard"
import { set } from "zod"

type Card = typeof cards.$inferSelect
type Group = typeof sets.$inferSelect & { cards: Card[] }
type Filter = "all" | "missing" | "owned"

export default function CardList({
  groups,
  owner,
  collectionId,
}: {
  groups: Group[]
  owner: boolean
  collectionId: string
}) {
  const [filter, setFilter] = useState<Filter>("all")


  function matchesFilter(card: Card){
    if (filter === "missing") return !card.owned;
    if (filter === "owned") return card.owned;
    return true;
  }
  const visible = groups
    .map((set) => ({
      ...set,
      shown:
       set.cards.filter(matchesFilter)
    }))
    .filter((set) => set.shown.length > 0)

  const setOption = groups
    .filter((set) => set.cards.length > 0)
    .map((set) => ({ id: set.id, name: set.name }))

  const allCards = groups.flatMap((set) => set.cards)
  const totalCount = allCards.length
  const missingCount = allCards.filter((c) => !c.owned).length
  const ownedCount = totalCount - missingCount;

  const filters : { value: Filter; label: string; count: number}[] = [
    {value: "all", label: "All", count: totalCount},
    {value: "missing", label: "Missing", count: missingCount},
    {value: "owned", label: "Owned", count: ownedCount}
  ]

  const emptyMessage = filter === "owned" ? "No owned cards yet." : filter === "missing" ? "Nothing missing. Set complete!" : "No cards yet"

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-2">
          {filters.map((f) => (
            <Button key={f.value} size="sm" variant={filter === f.value ? "default" : "outline"}
            onClick={() => setFilter(f.value)}>
              {f.label} {f.count}
            </Button>
          ))}
         
        </div>

        {owner && <AddCard sets={setOption} collectionId={collectionId} />}
      </div>
        
        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (


      <div className="divide-y overflow-hidden rounded-xl border bg-card">
        {visible.map((set) => {
          const owned = set.cards.filter((c) => c.owned).length

          return (
            <section key={set.id}>
              <div className="flex items-center justify-between bg-background px-3 py-2">
                <h2 className="font-bold">{set.name}</h2>

                <span className="text-sm">
                  {set.cards.length > 0 && owned === set.cards.length
                    ? "Completed"
                    : `${owned} of ${set.cards.length}`}
                </span>
              </div>
              <ul className="divide-y">
                {set.shown.map((card) => (
                  <li
                    key={card.id}
                    className="flex items-center px-3 py-1.5 even:bg-muted/30"
                  >
                    <CardDetails
                      card={card}
                      sets={setOption}
                      setName={set.name}
                      owner={owner}
                    />

                    <OwnedToggle id={card.id} owned={card.owned} />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
        )}
    </>
  )
}
