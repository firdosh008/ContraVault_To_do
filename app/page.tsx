"use client"

import { useState } from "react"
import { TaskBoard } from "@/components/task-board"
import { TaskForm } from "@/components/task-form"
import { CategoryManager } from "@/components/category-manager"
import { Plus, Sparkles } from "lucide-react"

export default function Home() {
  const [showNewTaskForm, setShowNewTaskForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleTaskCreated = () => {
    setShowNewTaskForm(false)
    setRefreshKey((prev) => prev + 1)
  }

  const handleTaskUpdated = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Tasks
              </h1>
            </div>
            <p className="text-muted-foreground text-sm sm:text-base ml-14">
              Manage and organize your tasks efficiently
            </p>
          </div>
          <button
            onClick={() => setShowNewTaskForm(!showNewTaskForm)}
            className="group px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 hover:scale-105 font-medium flex items-center gap-2"
          >
            <Plus className="w-5 h-5 transition-transform group-hover:rotate-90 duration-300" />
            New Task
          </button>
        </div>

        {showNewTaskForm && (
          <div className="mb-8 animate-in slide-in-from-top-4 fade-in duration-300">
            <TaskForm onTaskCreated={handleTaskCreated} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="lg:col-span-1">
            <CategoryManager onCategoryUpdated={handleTaskUpdated} />
          </div>
          <div className="lg:col-span-3">
            <TaskBoard key={refreshKey} onTaskUpdated={handleTaskUpdated} />
          </div>
        </div>
      </div>
    </main>
  )
}
