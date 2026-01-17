"use client"

import { useEffect, useState } from "react"
import { TaskCard } from "./task-card"
import { TaskFilters, type TaskFilterState } from "./task-filters"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Task, Category } from "@/lib/types"
import { Circle, Clock, CheckCircle2, Loader2 } from "lucide-react"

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
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading tasks...</p>
        </div>
      </div>
    )
  }

  const filteredTasks = getFilteredAndSortedTasks(tasks)

  const statusConfig: Record<string, { label: string; icon: any; color: string; gradient: string }> = {
    todo: {
      label: "To Do",
      icon: Circle,
      color: "text-blue-500",
      gradient: "from-blue-500/10 to-blue-500/5",
    },
    "in-progress": {
      label: "In Progress",
      icon: Clock,
      color: "text-amber-500",
      gradient: "from-amber-500/10 to-amber-500/5",
    },
    completed: {
      label: "Completed",
      icon: CheckCircle2,
      color: "text-emerald-500",
      gradient: "from-emerald-500/10 to-emerald-500/5",
    },
  }

  return (
    <div className="space-y-6">
      <TaskFilters categories={categories} onFilterChange={setFilters} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STATUSES.map((status) => {
          const statusTasks = filteredTasks.filter((task) => task.status === status)
          const config = statusConfig[status]
          const Icon = config.icon

          return (
            <div
              key={status}
              className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${config.gradient}`}>
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">{config.label}</h2>
                  <p className="text-xs text-muted-foreground">{statusTasks.length} tasks</p>
                </div>
              </div>
              <div className="space-y-3 min-h-[200px]">
                {statusTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className={`p-3 rounded-full bg-gradient-to-br ${config.gradient} mb-3`}>
                      <Icon className={`w-6 h-6 ${config.color} opacity-50`} />
                    </div>
                    <p className="text-muted-foreground text-sm">No tasks</p>
                  </div>
                ) : (
                  statusTasks.map((task, idx) => (
                    <div
                      key={task.id}
                      className="animate-in slide-in-from-bottom-2 fade-in"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <TaskCard
                        task={task}
                        categories={categories}
                        onDelete={handleTaskDelete}
                        onUpdate={handleTaskUpdate}
                      />
                    </div>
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
