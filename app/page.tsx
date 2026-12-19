import Table from "../components/table"

export default async function Page() {
  return (
    <main className="max-w-md mx-auto px-3 py-2 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Psyduck</h1>

      <Table />
    </main>
  )
}
