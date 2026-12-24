"use client"

import type { cards, sets } from "@/db/schema"

import { OwnedToggle } from "./owned"
import { useState } from "react"
import { Button } from "./ui/button"
import { CardDetails } from "./card-details"

type Card = typeof cards.$inferSelect
type Group = typeof sets.$inferSelect & { cards: Card[] }

export default function CardList({ groups }: { groups: Group[] }) {
  const [missingOnly, setMissingOnly ] = useState(false)



  const visible = groups.map((set) => ({...set, shown: missingOnly ? set.cards.filter((c) => !c.owned ) : set.cards})).filter((set) => set.shown.length > 0)
  const setOption = groups.map((set) => ({id: set.id, name:set.name}))


  return (
    <>
      <div className="mb-3 flex gap-2">
        <Button
          size="sm"
          variant={missingOnly ? "outline" : "default"}
          onClick={() => setMissingOnly(false)}
        >
          All
        </Button>

        <Button
          size="sm"
          variant={missingOnly ? "default" : "outline"}
          onClick={() => setMissingOnly(true)}
        >
          Missing
        </Button>
      </div>

      {visible.map((set) => {
        const owned = set.cards.filter((c) => c.owned).length

        return (
          <section key={set.id} className="rounded-xs border bg-card">
            <div className="flex items-center justify-between bg-background px-2 py-1">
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
                  className="flex items-center p-2 even:bg-muted/30"
                >
                  <CardDetails card={card} sets={setOption} setName={set.name}/>

                  <OwnedToggle id={card.id} owned={card.owned} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
