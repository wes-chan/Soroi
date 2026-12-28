import { randomUUID } from "node:crypto";
import { db, pool } from "../db";
import { sets, cards, labels, cardLabels, collections } from "../db/schema";


const setData = [
  { name: "Gym Heroes", sortOrder: 30, isMain: true, groupName: "WOTC" },
  { name: "Boundaries Crossed", sortOrder: 170, isMain: true, groupName: "PCI" },
];

const labelData = [
  { name: "Priority", color: "#6B3F6E" },
  { name: "Expensive", color: "#2F6BC4" },
];


type SeedCard = {
  set: string;
  name: string;
  variant?: string;
  cardNumber?: string;
  owned: boolean;
  condition?: string;
  paidPrice?: string;
  notes?: string;
  labels?: string[];
};

const cardData: SeedCard[] = [

  { set: "Gym Heroes", name: "Misty's Psyduck", variant: "1st Edition", owned: true, paidPrice: "13.56", notes: "Hard to come by due to low set print" },
  { set: "Gym Heroes", name: "Misty's Psyduck", variant: "Unlimited", owned: true, condition: "NM", paidPrice: "6.25" },
  { set: "Gym Heroes", name: "Misty's Psyduck", variant: "Gold W Stamp", owned: false, labels: ["Priority"] },


  { set: "Boundaries Crossed", name: "Psyduck", variant: "Normal", cardNumber: "#32", owned: true, paidPrice: "3.99" },
  { set: "Boundaries Crossed", name: "Psyduck", variant: "Reverse Holo", cardNumber: "#32", owned: false, labels: ["Expensive"] },
  { set: "Boundaries Crossed", name: "Psyduck", variant: "Normal", cardNumber: "#33", owned: true, paidPrice: "3.89" },
  {
    set: "Boundaries Crossed",
    name: "Psyduck",
    variant: "Reverse Holo",
    cardNumber: "#33",
    owned: true,
    condition: "LP",
    paidPrice: "0.00",
    notes: "Got it early. A friend gave it to me for free.",
  },
];

async function main() {
 
  await db.delete(cardLabels);
  await db.delete(cards);
  await db.delete(labels);
  await db.delete(sets);
  await db.delete(collections);

  const [psyduck] = await db.insert(collections).values({ name: "Psyduck", slug:"psyduck"}).returning({ id: collections.id})
  const insertedSets = await db.insert(sets).values(setData.map((s) => ({ ...s, collectionId: psyduck.id}))).returning()

 
  const insertedLabels = await db.insert(labels).values(labelData).returning();

  const setIdByName = Object.fromEntries(insertedSets.map((s) => [s.name, s.id]));
  const labelIdByName = Object.fromEntries(insertedLabels.map((l) => [l.name, l.id]));


  const cardRows = cardData.map(({ set, labels: cardLabelNames, ...card }) => {
    const setId = setIdByName[set];
    if (!setId) throw new Error(`Unknown set "${set}" on card ${card.name} ${card.variant ?? ""}`);
    return {
      ...card,
      id: randomUUID(),
      setId,
      acquiredAt: card.owned ? new Date() : null,
      labelNames: cardLabelNames ?? [],
    };
  });

  await db.insert(cards).values(cardRows.map(({ labelNames, ...row }) => row));


  const links = cardRows.flatMap((row) =>
    row.labelNames.map((labelName) => {
      const labelId = labelIdByName[labelName];
      if (!labelId) throw new Error(`Unknown label "${labelName}"`);
      return { cardId: row.id, labelId };
    }),
  );
  if (links.length) await db.insert(cardLabels).values(links);

  const ownedCount = cardRows.filter((c) => c.owned).length;
  console.log(
    `Seeded ${insertedSets.length} sets, ${cardRows.length} cards (${ownedCount} owned), ` +
      `${insertedLabels.length} labels, ${links.length} label links.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => pool.end());
