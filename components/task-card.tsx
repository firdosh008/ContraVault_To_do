"use client"

import { useState, useEffect } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Task, Tag, Category } from "@/lib/types"

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
}

interface TaskCardProps {
  task: Task
  categories?: Category[]
  onDelete?: () => void
  onUpdate?: () => void
}

export function TaskCard({ task, categories, onDelete, onUpdate }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(task.title)
  const [tags, setTags] = useState<Tag[]>([])
  const [taskTags, setTaskTags] = useState<string[]>([])
  const [showTagInput, setShowTagInput] = useState(false)
  const [newTag, setNewTag] = useState("")
  const [category, setCategory] = useState<Category | null>(null)

  useEffect(() => {
    loadTags()
    loadTaskTags()
  }, [task.id])

  async function loadTags() {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.from("tags").select("*")
      if (error) throw error
      setTags(data || [])
    } catch (error) {
      console.error("Failed to load tags:", error)
    }
  }

  async function loadTaskTags() {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.from("tasks_tags").select("tag_id").eq("task_id", task.id)
      if (error) throw error
      setTaskTags((data || []).map((item: { tag_id: string }) => item.tag_id))
    } catch (error) {
      console.error("Failed to load task tags:", error)
    }
  }

  useEffect(() => {
    if (task.category_id && categories) {
      const cat = categories.find((c) => c.id === task.category_id)
      setCategory(cat || null)
    }
  }, [task.category_id, categories])

  async function handleAddTag(tagId: string) {
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("tasks_tags").insert([{ task_id: task.id, tag_id: tagId }])
      if (error) throw error
      await loadTaskTags()
    } catch (error) {
      console.error("Failed to add tag:", error)
    }
  }

  async function handleRemoveTag(tagId: string) {
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("tasks_tags").delete().eq("task_id", task.id).eq("tag_id", tagId)
      if (error) throw error
      await loadTaskTags()
    } catch (error) {
      console.error("Failed to remove tag:", error)
    }
  }

  async function handleCreateTag() {
    if (!newTag.trim()) return
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from("tags")
        .insert([{ name: newTag.trim() }])
        .select()
        .single()
      if (error) throw error
      setNewTag("")
      await loadTags()
      if (data) {
        await handleAddTag(data.id)
      }
    } catch (error) {
      console.error("Failed to create tag:", error)
    }
  }

  async function handleCategoryChange(categoryId: string | null) {
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("tasks").update({ category_id: categoryId }).eq("id", task.id)
      if (error) throw error
      onUpdate?.()
    } catch (error) {
      console.error("Failed to update category:", error)
    }
  }

  async function handleStatusChange(newStatus: string) {
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", task.id)
      if (error) throw error
      onUpdate?.()
    } catch (error) {
      console.error("Failed to update task status:", error)
    }
  }

  async function handleDelete() {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        const supabase = getSupabaseClient()
        const { error } = await supabase.from("tasks").delete().eq("id", task.id)
        if (error) throw error
        onDelete?.()
      } catch (error) {
        console.error("Failed to delete task:", error)
      }
    }
  }

  async function handleSaveTitle() {
    if (editedTitle.trim() === task.title) {
      setIsEditing(false)
      return
    }

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("tasks").update({ title: editedTitle }).eq("id", task.id)
      if (error) throw error
      setIsEditing(false)
      onUpdate?.()
    } catch (error) {
      console.error("Failed to update task:", error)
    }
  }

  const assignedTags = tags.filter((tag) => taskTags.includes(tag.id))
  const availableTags = tags.filter((tag) => !taskTags.includes(tag.id))

  return (
    <div className="bg-background border border-border rounded-lg p-4 hover:shadow-md transition">
      {isEditing ? (
        <div className="space-y-2 mb-3">
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            className="w-full px-2 py-1 border border-input rounded bg-background text-foreground"
            onBlur={() => handleSaveTitle()}
            autoFocus
          />
        </div>
      ) : (
        <p
          onClick={() => setIsEditing(true)}
          className="font-medium text-foreground mb-3 cursor-pointer hover:text-primary"
        >
          {task.title}
        </p>
      )}

      {task.description && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{task.description}</p>}

      <div className="flex flex-wrap gap-2 mb-3">
        <span className={`text-xs px-2 py-1 rounded ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low}`}>
          {task.priority}
        </span>
        {category && (
          <span className="text-xs px-2 py-1 rounded text-white" style={{ backgroundColor: category.color }}>
            {category.name}
          </span>
        )}
        {task.due_date && (
          <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>

      {assignedTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {assignedTags.map((tag) => (
            <span
              key={tag.id}
              onClick={() => handleRemoveTag(tag.id)}
              className="text-xs px-2 py-1 rounded bg-accent text-accent-foreground cursor-pointer hover:opacity-75 transition"
            >
              {tag.name} ×
            </span>
          ))}
        </div>
      )}

      <div className="space-y-2 mb-3">
        {categories && (
          <select
            value={task.category_id || ""}
            onChange={(e) => handleCategoryChange(e.target.value || null)}
            className="w-full text-sm px-2 py-1 border border-input rounded bg-background text-foreground"
          >
            <option value="">No category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        )}

        {showTagInput ? (
          <div className="flex gap-1">
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="flex-1 text-sm px-2 py-1 border border-input rounded bg-background text-foreground"
            >
              <option value="">Select or create tag...</option>
              {availableTags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (newTag) {
                  if (availableTags.find((t) => t.id === newTag)) {
                    handleAddTag(newTag)
                  } else {
                    handleCreateTag()
                  }
                }
              }}
              className="text-sm px-2 py-1 bg-primary text-primary-foreground rounded hover:opacity-90"
            >
              Add
            </button>
            <button
              onClick={() => setShowTagInput(false)}
              className="text-sm px-2 py-1 bg-muted text-muted-foreground rounded hover:opacity-90"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowTagInput(true)}
            className="text-sm px-2 py-1 text-primary border border-primary rounded hover:bg-primary hover:text-primary-foreground transition w-full"
          >
            + Add tag
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <select
          value={task.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="flex-1 text-sm px-2 py-1 border border-input rounded bg-background text-foreground"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <button
          onClick={handleDelete}
          className="text-xs px-3 py-1 rounded bg-destructive text-destructive-foreground hover:opacity-90"
        >
          Delete
        </button>
      </div>
    </div>
  )
}
