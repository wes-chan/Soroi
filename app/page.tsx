import { AddCard } from "@/components/addCard"
import Table from "../components/table"

export default async function Page() {
  return (
    <main className="mx-auto max-w-md px-3 py-2">
      <div className="flex justify-between items-center pb-5">
        <h1 className=" text-2xl font-bold">Psyduck</h1>
       
      </div>
      <Table />
    </main>
  )
}
