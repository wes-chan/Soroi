import Link from "next/link"
import { asc } from "drizzle-orm"
import { db } from "@/db"
import { collections } from "@/db/schema"
import { AuthButton } from "@/components/auth-button"
import { auth } from "@/lib/auth/server"

export default async function Page() {
  const collectionList = await db
    .select()
    .from(collections)
    .orderBy(asc(collections.name))
  const { data: session } = await auth.getSession()
  const signedIn = !!session?.user

  return (
    <main className="mx-auto max-w-md px-3 py-2">
      <h1 className="mb-4 text-xl font-bold">Collections</h1>

      {collectionList.length === 0 ? (
        <p>No collection yet.</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {collectionList.map((collection) => (
            <li key={collection.id}>
              <Link
                className="block px-3 py-3 transition-colors duration-200 hover:bg-muted/50"
                href={`/c/${collection.slug}`}
              >
                {collection.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-6 text-center text-xs text-muted-foreground">
        <AuthButton signedIn={signedIn} />
      </footer>
    </main>
  )
}
