const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" })
const VARIANT_ORDER = ["1st Edition", "Unlimited", "Normal", "Reverse Holo"]

function variantRank(variant: string | null){
    const index = VARIANT_ORDER.indexOf(variant ?? "")
    return index === -1 ? VARIANT_ORDER.length : index;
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