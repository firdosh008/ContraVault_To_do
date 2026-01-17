"use client"

import { useState } from "react"
import type { Category } from "@/lib/types"

interface TaskFiltersProps {
  categories: Category[]
  onFilterChange: (filters: TaskFilterState) => void
}

export interface TaskFilterState {
  priority: string[]
  category: string | null
  search: string
  sortBy: "date" | "priority" | "name"
}

export function TaskFilters({ categories, onFilterChange }: TaskFiltersProps) {
  const [filters, setFilters] = useState<TaskFilterState>({
    priority: [],
    category: null,
    search: "",
    sortBy: "date",
  })

  const handlePriorityChange = (priority: string) => {
    const newPriorities = filters.priority.includes(priority)
      ? filters.priority.filter((p) => p !== priority)
      : [...filters.priority, priority]

    const newFilters = { ...filters, priority: newPriorities }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleCategoryChange = (categoryId: string | null) => {
    const newFilters = { ...filters, category: categoryId }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleSearchChange = (search: string) => {
    const newFilters = { ...filters, search }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleSortChange = (sortBy: "date" | "priority" | "name") => {
    const newFilters = { ...filters, sortBy }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 mb-6">
      <div className="space-y-4">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Priority</label>
            <div className="space-y-2">
              {["low", "medium", "high"].map((priority) => (
                <label key={priority} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.priority.includes(priority)}
                    onChange={() => handlePriorityChange(priority)}
                    className="rounded"
                  />
                  <span className="text-sm text-foreground capitalize">{priority}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category</label>
            <select
              value={filters.category || ""}
              onChange={(e) => handleCategoryChange(e.target.value || null)}
              className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Sort by</label>
            <select
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value as "date" | "priority" | "name")}
              className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
            >
              <option value="date">Date created</option>
              <option value="priority">Priority</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        {(filters.priority.length > 0 || filters.category || filters.search || filters.sortBy !== "date") && (
          <button
            onClick={() => {
              const reset = { priority: [], category: null, search: "", sortBy: "date" as const }
              setFilters(reset)
              onFilterChange(reset)
            }}
            className="text-sm text-primary hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
