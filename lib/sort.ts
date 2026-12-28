const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" })
export const VARIANT_OPTIONS = [
  "1st Edition",
  "Shadowless",
  "Unlimited",
  "Normal",
  "Holo",
  "Reverse Holo",
  "Cosmos Holo",
  "Poke Ball Reverse",
  "Master Ball Reverse",
  "Prerelease",
  "Staff",
  "Promo",
]

function variantRank(variant: string | null){
   const v = (variant ?? "").trim().toLowerCase();
   const index = VARIANT_OPTIONS.findIndex((o) => o.toLowerCase() === v)
   return index === -1 ? VARIANT_OPTIONS.length : index;
}

type SortableCard = {
    cardNumber: string | null; 
    variant: string | null;

}


export function compareCards(a: SortableCard, b: SortableCard){
    return (
        collator.compare(a.cardNumber ?? "", b.cardNumber ?? "") ||
        variantRank(a.variant) - variantRank(b.variant) || 
        collator.compare(a.variant ?? "",  b.variant ?? "")
    )
}