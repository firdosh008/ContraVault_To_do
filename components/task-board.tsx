"use client"

import { useEffect, useState } from "react"
import { TaskCard } from "./task-card"
import { TaskFilters, type TaskFilterState } from "./task-filters"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Task, Category } from "@/lib/types"

const STATUSES = ["todo", "in-progress", "completed"] as const

interface TaskBoardProps {
  onTaskUpdated?: () => void
}

export function TaskBoard({ onTaskUpdated }: TaskBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<TaskFilterState>({
    priority: [],
    category: null,
    search: "",
    sortBy: "date",
  })

  useEffect(() => {
    loadTasks()
    loadCategories()
  }, [])

  async function loadTasks() {
    try {
      setLoading(true)
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.from("tasks").select("*")

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error("Failed to load tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  async function loadCategories() {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.from("categories").select("*")
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error("Failed to load categories:", error)
    }
  }

  const handleTaskDelete = () => {
    loadTasks()
    onTaskUpdated?.()
  }

  const handleTaskUpdate = () => {
    loadTasks()
    onTaskUpdated?.()
  }

  const getFilteredAndSortedTasks = (tasks: Task[]) => {
    let filtered = [...tasks]

    // Apply filters
    if (filters.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(search) ||
          (task.description && task.description.toLowerCase().includes(search)),
      )
    }

    if (filters.priority.length > 0) {
      filtered = filtered.filter((task) => filters.priority.includes(task.priority))
    }

    if (filters.category) {
      filtered = filtered.filter((task) => task.category_id === filters.category)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case "priority":
          const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        case "name":
          return a.title.localeCompare(b.title)
        case "date":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

    return filtered
  }

  if (loading) {
    return <div className="text-center py-12">Loading tasks...</div>
  }

  const filteredTasks = getFilteredAndSortedTasks(tasks)

  return (
    <div>
      <TaskFilters categories={categories} onFilterChange={setFilters} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STATUSES.map((status) => {
          const statusTasks = filteredTasks.filter((task) => task.status === status)
          const statusLabels: Record<string, string> = {
            todo: "To Do",
            "in-progress": "In Progress",
            completed: "Completed",
          }

          return (
            <div key={status} className="bg-card rounded-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-card-foreground mb-4">{statusLabels[status]}</h2>
              <div className="space-y-3">
                {statusTasks.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No tasks</p>
                ) : (
                  statusTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      categories={categories}
                      onDelete={handleTaskDelete}
                      onUpdate={handleTaskUpdate}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
