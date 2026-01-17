"use client"

import { useState } from "react"
import type { Category } from "@/lib/types"
import { Search, Filter, X } from "lucide-react"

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
    <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 mb-6 shadow-sm">
      <div className="space-y-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-12 pr-4 py-3 border border-input rounded-xl bg-background/50 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <label className="block text-sm font-semibold text-foreground">Priority</label>
            </div>
            <div className="space-y-2.5">
              {["low", "medium", "high"].map((priority) => (
                <label
                  key={priority}
                  className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.priority.includes(priority)}
                    onChange={() => handlePriorityChange(priority)}
                    className="w-4 h-4 rounded border-2 border-primary/30 text-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                  <span className="text-sm text-foreground capitalize font-medium group-hover:text-primary transition-colors">
                    {priority}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Category</label>
            <select
              value={filters.category || ""}
              onChange={(e) => handleCategoryChange(e.target.value || null)}
              className="w-full px-4 py-2.5 border border-input rounded-xl bg-background/50 text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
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
            <label className="block text-sm font-semibold text-foreground mb-3">Sort by</label>
            <select
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value as "date" | "priority" | "name")}
              className="w-full px-4 py-2.5 border border-input rounded-xl bg-background/50 text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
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
            className="group flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <X className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
