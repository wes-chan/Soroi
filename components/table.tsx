import { db } from "@/db"
import { cards, sets } from "@/db/schema"
import { asc } from "drizzle-orm"
import { cn } from "@/lib/utils"
import { compareCards } from "@/lib/sort"
import { OwnedToggle } from "./owned"
import { AddCard } from "./addCard"
import CardList from "./card-list"
import { auth } from "@/lib/auth/server"
import { AuthButton } from "./auth-button"
import { isOwner } from "@/lib/auth/owner"
import { Stats } from "./stats"

export default async function Table() {
  const { data: session } = await auth.getSession()
  const signedIn = !!session?.user

  const [allSets, allCards] = await Promise.all([
    db.select().from(sets).orderBy(asc(sets.sortOrder)),
    db.select().from(cards),
  ])

  const grouped = allSets.map((set) => ({
    ...set,
    cards: allCards.filter((card) => card.setId === set.id).sort(compareCards),
  }))

  const owner = await isOwner()

  return (
    <>
      <header className="flex items-center justify-between pb-5">
        <h1 className="text-md font-medium text-muted-foreground">Soroi</h1>
      </header>

      <Stats name="Psyduck" cards={allCards} />

      <CardList groups={grouped} owner={owner} />

      <footer className="mt-6 text-center text-xs text-muted-foreground">
        <AuthButton signedIn={signedIn} />
      </footer>
    </>
  )
}
