import { db } from "@/db"
import { cards, sets } from "@/db/schema"
import { asc } from "drizzle-orm"
import { cn } from "@/lib/utils"
import { compareCards } from "@/lib/sort"
import { OwnedToggle } from "./owned"
import { AddCard } from "./addCard"
import CardList from "./card-list"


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
     <CardList groups={grouped}/>
    </>
  )
}
