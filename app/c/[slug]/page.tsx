import Table from "@/components/table"

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return (
    <main className="mx-auto max-w-md px-3 py-2">
      <Table slug={slug} />
    </main>
  )
}
