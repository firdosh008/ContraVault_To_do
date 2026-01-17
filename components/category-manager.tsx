"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Category } from "@/lib/types"

interface CategoryManagerProps {
  onCategoryUpdated?: () => void
}

export function CategoryManager({ onCategoryUpdated }: CategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [newCategoryName, setNewCategoryName] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      setLoading(true)
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error("Failed to load categories:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!newCategoryName.trim()) return

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("categories").insert([
        {
          name: newCategoryName.trim(),
          color: "#" + Math.floor(Math.random() * 16777215).toString(16),
        },
      ])

      if (error) throw error
      setNewCategoryName("")
      await loadCategories()
      onCategoryUpdated?.()
    } catch (error) {
      console.error("Failed to create category:", error)
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="font-semibold text-card-foreground mb-4">Categories</h3>

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading...</p>
      ) : (
        <>
          <div className="space-y-2 mb-4">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center gap-2 p-2 rounded hover:bg-muted transition">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
                <span className="text-sm text-foreground">{category.name}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCategory} className="space-y-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category..."
              className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="w-full px-3 py-2 text-sm bg-primary text-primary-foreground rounded hover:opacity-90 transition"
            >
              Add
            </button>
          </form>
        </>
      )}
    </div>
  )
}
