"use client"

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { useState } from "react"
import { addCard } from "@/app/actions"

import type { cards } from "@/db/schema"

type Card = typeof cards.$inferSelect

export function CardDetails({ card }: { card: Card }) {
  return (
    <Drawer>
      <DrawerTrigger className="flex-1 py-1 text-left cursor-pointer ">
        
          {card.variant}
          <span className="ml-2 text-xs">{card.cardNumber}</span>
      
      </DrawerTrigger>

      <DrawerContent></DrawerContent>
    </Drawer>
  )
}
