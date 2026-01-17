"use client"

import { useState } from "react"
import { TaskBoard } from "@/components/task-board"
import { TaskForm } from "@/components/task-form"
import { CategoryManager } from "@/components/category-manager"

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
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Tasks</h1>
            <p className="text-muted-foreground">Manage and organize your tasks efficiently</p>
          </div>
          <button
            onClick={() => setShowNewTaskForm(!showNewTaskForm)}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
          >
            + New Task
          </button>
        </div>

        {showNewTaskForm && (
          <div className="mb-8">
            <TaskForm onTaskCreated={handleTaskCreated} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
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
