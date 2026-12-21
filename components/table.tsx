import { db } from "@/db"
import { cards, sets } from "@/db/schema"
import { asc } from "drizzle-orm"
import { cn } from "@/lib/utils"
import { compareCards } from "@/lib/sort"
import { OwnedToggle } from "./owned"
import { AddCard } from "./addCard"


export default async function Table() {
  const [allSets, allCards] = await Promise.all([
    db.select().from(sets).orderBy(asc(sets.sortOrder)),
    db.select().from(cards),
  ])

  const grouped = allSets.map((set) => ({
    ...set,
    cards: allCards
      .filter((card) => card.setId === set.id)
      .sort(compareCards)
    
  }))

  return (
    <>
     <AddCard sets={allSets}  />
      {grouped.map((set) => {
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
              {set.cards.map((card) => (
                <li key={card.id} className="flex p-2 even:bg-muted/30 items-center">
                  
                    <span className="flex-1">
                      {card.variant}
                      <span className="ml-2 text-xs">{card.cardNumber}</span>
                    </span>
                    
                    <OwnedToggle id={card.id} owned={card.owned}/>
                  
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
