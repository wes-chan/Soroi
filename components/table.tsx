import { db } from "@/db"
import { cards, collections, sets } from "@/db/schema"
import { asc, eq } from "drizzle-orm"
import { compareCards } from "@/lib/sort"

import CardList from "./card-list"
import { auth } from "@/lib/auth/server"
import { AuthButton } from "./auth-button"
import { isOwner } from "@/lib/auth/owner"
import { Stats } from "./stats"
import { notFound } from "next/navigation"
import Link from "next/link"
import { DropdownCollection } from "@/components/dropdown-collection"


export default async function Table({ slug }: { slug: string }) {
  const { data: session } = await auth.getSession()
  const signedIn = !!session?.user

  const [collection] = await db
    .select()
    .from(collections)
    .where(eq(collections.slug, slug))
    .limit(1)

  if (!collection) notFound()

  const [allSets, allCards] = await Promise.all([
    db
      .select()
      .from(sets)
      .where(eq(sets.collectionId, collection.id))
      .orderBy(asc(sets.sortOrder)),
    db.select().from(cards),
  ])

  const grouped = allSets.map((set) => ({
    ...set,
    cards: allCards.filter((card) => card.setId === set.id).sort(compareCards),
  }))

  const collectionCards = grouped.flatMap((s) => s.cards)

  const owner = await isOwner()

  return (
    <>
      <header className="flex items-center justify-between pb-3 py-5">
        <Link href="/" className="text-sm text-muted-foreground">
          ← Collections
        </Link>

          {owner && (
      
          <DropdownCollection
          id={collection.id}
          name={collection.name}
          slug={collection.slug}
          cardCount={collectionCards.length}/>
       
      )}
      </header>

      <Stats name={collection.name} cards={grouped.flatMap((s) => s.cards)} />

      <CardList groups={grouped} owner={owner} collectionId={collection.id} />

    

      <footer className="mt-6  pb-16 text-center text-xs text-muted-foreground">
        <AuthButton signedIn={signedIn} />
      </footer>
    </>
  )
}
