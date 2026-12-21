import { Skeleton } from "@/components/ui/skeleton"

function SkeletonSet({ rows }: { rows: number }) {
  return (
    <section>
      <div className="flex items-center justify-between bg-muted px-2 py-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-10" />
      </div>

      <ul className="divide-y">
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="flex justify-between p-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-12 rounded-sm" />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Loading(){
    return (
      <main className="mx-auto max-w-md px-3 py-2">
      <h1 className="pb-5 text-2xl font-bold">Psyduck</h1>
      <div className="overflow-hidden rounded-xs border bg-card">
        <SkeletonSet rows={3} />
        <SkeletonSet rows={4} />
      </div>
    </main>
    )
}