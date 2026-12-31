"use client"

import { useState } from "react"
import Papa from "papaparse"
import { importCards } from "@/app/actions"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer"
import { Button } from "./ui/button"

type ImportCsvProps = {
  collectionId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Row = Record<string, string>

export function ImportCsv({
  collectionId,
  open,
  onOpenChange,
}: ImportCsvProps) {
  const [rows, setRows] = useState<Row[]>([])
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const [fileName, setFileName] = useState("")


  function reset() {
    setRows([])
    setMessage("")
    setPending(false)
    setFileName("")
  }

  function handleOpenChange(next: boolean) {
    onOpenChange(next)
    if (!next) reset()
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]

    if (!file) return
    setMessage("")
    setFileName(file.name)

    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (result) => setRows(result.data),
      error: () => setMessage("Couldn't read that file"),
    })
  }

  async function handleImport() {
    setPending(true)
    const res = await importCards(collectionId, rows)
    setPending(false)

    if (!res) {
      setMessage("Some rows aren't valid. Check the set and name column")
      return
    }

    handleOpenChange(false)
  }

  const setCount = new Set(rows.map((r) => r.set)).size

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Import CSV</DrawerTitle>
          <DrawerDescription className="text-xs">
            Columns: set, name, cardNumber, variant, owned, paidPrice,
            acquiredAt, condition, notes. Only set and name are required
          </DrawerDescription>
        </DrawerHeader>

        <div className="mx-4 my-5 flex flex-col items-center">
          {fileName ? (
            <div className="flex w-full items-center justify-between  rounded-lg border p-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  {fileName}
                </p>

                {rows.length > 0 && (
                  <p className="text-sm">
                    {rows.length} cards in {setCount} sets, ready to import
                  </p>
                )}
              </div>

              <Button onClick={()=> reset()}>Change</Button>
            </div>
          ) : (
            <div>
              <label htmlFor="csvFile" className="rounded-full border p-2 cursor-pointer" >
                Choose CSV file
              </label>
              <input
                id="csvFile"
                type="file"
                accept=".csv, text/csv"
                onChange={handleFile}
                className="sr-only "
              />
            </div>
          )}

          {message && <p className="text-sm text-destructive">{message}</p>}
        </div>

        <DrawerFooter>
          <Button
            onClick={handleImport}
            disabled={rows.length === 0 || pending}
          >
            {pending ? "Importing..." : "Import"}
          </Button>
          <DrawerClose render={<Button variant="outline" />}>
            Cancel
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
