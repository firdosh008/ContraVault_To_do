"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Category } from "@/lib/types"
import { FolderOpen, Plus, Loader2 } from "lucide-react"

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
    <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-sm sticky top-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl">
          <FolderOpen className="w-5 h-5 text-primary" />
        </div>
        <h3 className="font-semibold text-card-foreground text-lg">Categories</h3>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-6 max-h-[400px] overflow-y-auto custom-scrollbar">
            {categories.length === 0 ? (
              <div className="text-center py-8">
                <div className="p-3 bg-muted/50 rounded-full w-fit mx-auto mb-3">
                  <FolderOpen className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No categories yet</p>
              </div>
            ) : (
              categories.map((category, idx) => (
                <div
                  key={category.id}
                  className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 cursor-pointer animate-in slide-in-from-left fade-in"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <div
                    className="w-4 h-4 rounded-full ring-2 ring-offset-2 ring-offset-card shadow-sm transition-transform group-hover:scale-110"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm text-foreground font-medium group-hover:text-primary transition-colors">
                    {category.name}
                  </span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddCategory} className="space-y-3 pt-4 border-t border-border/30">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category..."
              className="w-full px-4 py-2.5 text-sm border border-input rounded-xl bg-background/50 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            <button
              type="submit"
              className="group w-full px-4 py-2.5 text-sm bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl hover:shadow-md hover:shadow-primary/25 transition-all duration-200 font-medium flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
              Add Category
            </button>
          </form>
        </>
      )}
    </div>
  )
}
