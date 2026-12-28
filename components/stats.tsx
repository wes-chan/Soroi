
import type { cards } from "@/db/schema"
type Card = typeof cards.$inferSelect

export function Stats({name, cards} : {name: string, cards: Card[]}){

    const owned = cards.filter((c) => c.owned).length;
    const total = cards.length;
    const left = total - owned;
    const totalCost = cards.reduce((total, card) => total + Number(card.paidPrice ?? 0), 0).toFixed(2);
    const percent = total > 0 ? Math.round((owned/total) * 100) : 0;
    return (
        <>
        <h1 className="text-4xl font-semibold mb-3">{name}</h1>
        <div className="flex flex-col gap-3  rounded-xl  mb-3 ">
          
                <p>
                    <span className="font-bold">{owned} of {total}</span> owned · {" "}
                    <span className="font-bold">{left}</span> left · {" "}
                    <span className="font-bold">${totalCost}</span> spent
                    
                </p> 

                <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-owned transition-[width] duration-500" style={{ width: `${percent}%`}}/>
                </div>

        




            <div>
                
            </div>
            
        </div>
        </>
    )
}

   
