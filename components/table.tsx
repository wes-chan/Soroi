import { db } from "@/db"
import { cards, sets } from "@/db/schema"
import { asc } from "drizzle-orm"
import { cn } from "@/lib/utils"
import { compareCards } from "@/lib/sort"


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
                <li key={card.id} className="flex p-2">
                  <div className="flex flex-1 justify-between">
                    <span>
                      {card.variant}
                      <span className="ml-2 text-xs">{card.cardNumber}</span>
                    </span>
                    <button
                      className={cn(
                        "w-12 cursor-pointer rounded-sm py-0.5 text-xs font-semibold",
                        card.owned
                          ? "bg-owned text-owned-foreground"
                          : "bg-missing text-missing-foreground"
                      )}
                    >
                      {card.owned ? "Yes" : "No"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
