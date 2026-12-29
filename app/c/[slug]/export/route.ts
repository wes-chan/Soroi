import { db } from "@/db";
import { cards, collections, sets } from "@/db/schema";
import { asc, inArray, eq } from "drizzle-orm";
import Papa from "papaparse"
import { compareCards } from "@/lib/sort"

export async function GET( request: Request,
    { params }: { params: Promise<{ slug: string}>}
){

    const { slug } = await params;

    const [collection] = await db.select().from(collections).where(eq(collections.slug, slug)).limit(1);
    
    if (!collection){
        return new Response("Not found", {status: 404});
    }

    const collectionSets = await db.select().from(sets).where(eq(sets.collectionId, collection.id)).orderBy(asc(sets.sortOrder))
   
    const setIds = collectionSets.map((s) => s.id);

    const collectionCards = setIds.length > 0 ? await db.select().from(cards).where(inArray(cards.setId, setIds)) :  [];

    const rows = collectionSets.flatMap((set) => 
    collectionCards.filter((card) => card.setId === set.id)
    .sort(compareCards).map((card) => ({
        set: set.name,
        name: card.name,
        cardNumber: card.cardNumber ?? "",
        variant: card.variant ?? "",
        owned: card.owned ? "yes" : "no",
        paidPrice: card.paidPrice ?? "",
        acquiredAt: card.acquiredAt ? card.acquiredAt.toLocaleDateString("en-CA", {timeZone: "Australia/Sydney"}) : "",
        condition: card.condition ?? "",
        notes: card.notes ?? ""
    })))

    const csv = Papa.unparse(rows, {
        columns: [
            "set", "name", "cardNumber", "variant", "owned", "paidPrice", "acquiredAt", "condition", "notes",
        ],
    })

    return new Response(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${collection.slug}.csv`
        }
    })
    
    
    
}