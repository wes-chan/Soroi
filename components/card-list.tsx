"use client"

import type { cards, sets } from "@/db/schema"

import { OwnedToggle } from "./owned"
import { useState } from "react"
import { Button } from "./ui/button"
import { CardDetails } from "./card-details"
import { AddCard } from "./addCard"

type Card = typeof cards.$inferSelect
type Group = typeof sets.$inferSelect & { cards: Card[] }



export default function CardList({

  groups,
  owner,
  collectionId,
}: {
  groups: Group[]
  owner: boolean
  collectionId: string,
}) {
  const [missingOnly, setMissingOnly] = useState(false)
  

  const visible = groups
    .map((set) => ({
      ...set,
      shown: missingOnly ? set.cards.filter((c) => !c.owned) : set.cards,
    }))
    .filter((set) => set.shown.length > 0)
  const setOption = groups.filter((set) => set.cards.length  > 0 ).map((set) => ({ id: set.id, name: set.name }))

  const allCards = groups.flatMap((set) => set.cards)
  const totalCount = allCards.length;
  const missingCount = allCards.filter((c) => !c.owned).length;

  return (
    <>
      <div className="mb-3 flex justify-between items-center">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={missingOnly ? "outline" : "default"}
            onClick={() => setMissingOnly(false)}
          >
            All {totalCount}
          </Button>

          <Button
            size="sm"
            variant={missingOnly ? "default" : "outline"}
            onClick={() => setMissingOnly(true)}
          >
            Missing {missingCount}
          </Button>
        </div>

        {owner && <AddCard sets={setOption} collectionId={collectionId} />}
      </div>
      <div className="divide-y overflow-hidden rounded-xl border bg-card">
      {visible.map((set) => {
        const owned = set.cards.filter((c) => c.owned).length

        return (
          <section key={set.id}>
            <div className="flex items-center justify-between bg-background px-3 py-2 ">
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

      
    </>
  )
}
