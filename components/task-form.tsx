"use client"

import type React from "react"

import { useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { FileText, AlignLeft, Flag, Calendar, Loader2 } from "lucide-react"

interface TaskFormProps {
  onTaskCreated?: () => void
}

export function TaskForm({ onTaskCreated }: TaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("medium")
  const [dueDate, setDueDate] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return

    try {
      setLoading(true)
      const supabase = getSupabaseClient()

      const { error } = await supabase.from("tasks").insert([
        {
          title: title.trim(),
          description: description.trim() || null,
          priority,
          due_date: dueDate || null,
          status: "todo",
          category_id: null,
        },
      ])

      if (error) throw error

      setTitle("")
      setDescription("")
      setPriority("medium")
      setDueDate("")
      onTaskCreated?.()
    } catch (error) {
      console.error("Failed to create task:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gradient-to-br from-card to-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-lg"
    >
      <div className="space-y-5">
        <div className="relative">
          <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            className="w-full pl-12 pr-4 py-3 border border-input rounded-xl bg-background/50 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
            required
          />
        </div>

        <div className="relative">
          <AlignLeft className="absolute left-4 top-4 w-5 h-5 text-muted-foreground pointer-events-none" />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)..."
            className="w-full pl-12 pr-4 py-3 border border-input rounded-xl bg-background/50 text-foreground placeholder:text-muted-foreground resize-none focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Flag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-input rounded-xl bg-background/50 text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium appearance-none cursor-pointer"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-input rounded-xl bg-background/50 text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group w-full px-4 py-3 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Creating...
            </>
          ) : (
            "Create Task"
          )}
        </button>
      </div>
    </form>
  )
}
