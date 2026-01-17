"use client"

import { useState, useEffect } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Task, Tag, Category } from "@/lib/types"
import { Calendar, Tag as TagIcon, Trash2, Check, X, Plus, Folder } from "lucide-react"

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700 dark:from-blue-900/50 dark:to-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800",
  medium:
    "bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700 dark:from-amber-900/50 dark:to-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800",
  high: "bg-gradient-to-r from-red-100 to-red-50 text-red-700 dark:from-red-900/50 dark:to-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800",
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
    <div className="group bg-gradient-to-br from-background to-background/50 border border-border/50 rounded-xl p-4 hover:shadow-lg hover:border-border transition-all duration-300 hover:scale-[1.02]">
      {isEditing ? (
        <div className="space-y-2 mb-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="flex-1 px-3 py-2 border border-primary/50 rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveTitle()
                if (e.key === "Escape") setIsEditing(false)
              }}
            />
            <button
              onClick={handleSaveTitle}
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="p-2 bg-muted text-muted-foreground rounded-lg hover:opacity-90 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <p
          onClick={() => setIsEditing(true)}
          className="font-semibold text-foreground mb-3 cursor-pointer hover:text-primary transition-colors leading-snug"
        >
          {task.title}
        </p>
      )}

      {task.description && (
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-2 mb-3">
        <span
          className={`text-xs font-medium px-3 py-1.5 rounded-full ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low}`}
        >
          {task.priority}
        </span>
        {category && (
          <span
            className="text-xs font-medium px-3 py-1.5 rounded-full text-white flex items-center gap-1.5 shadow-sm"
            style={{ backgroundColor: category.color }}
          >
            <Folder className="w-3 h-3" />
            {category.name}
          </span>
        )}
        {task.due_date && (
          <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-muted/50 text-muted-foreground flex items-center gap-1.5 border border-border/30">
            <Calendar className="w-3 h-3" />
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>

      {assignedTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {assignedTags.map((tag) => (
            <span
              key={tag.id}
              onClick={() => handleRemoveTag(tag.id)}
              className="group/tag text-xs font-medium px-3 py-1.5 rounded-full bg-gradient-to-r from-accent to-accent/80 text-accent-foreground cursor-pointer hover:from-destructive hover:to-destructive/90 transition-all duration-200 flex items-center gap-1.5 shadow-sm"
            >
              <TagIcon className="w-3 h-3" />
              {tag.name}
              <X className="w-3 h-3 opacity-0 group-hover/tag:opacity-100 transition-opacity" />
            </span>
          ))}
        </div>
      )}

      <div className="space-y-2 mb-4">
        {categories && (
          <div className="relative">
            <Folder className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <select
              value={task.category_id || ""}
              onChange={(e) => handleCategoryChange(e.target.value || null)}
              className="w-full text-sm pl-10 pr-3 py-2 border border-input rounded-lg bg-background text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            >
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {showTagInput ? (
          <div className="flex gap-2 animate-in slide-in-from-top-2 fade-in duration-200">
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="flex-1 text-sm px-3 py-2 border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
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
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowTagInput(false)}
              className="p-2 bg-muted text-muted-foreground rounded-lg hover:opacity-90 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowTagInput(true)}
            className="group/btn text-sm px-3 py-2 text-primary/80 border border-primary/30 rounded-lg hover:bg-primary hover:text-primary-foreground transition-all duration-200 w-full flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-4 h-4 transition-transform group-hover/btn:rotate-90 duration-200" />
            Add tag
          </button>
        )}
      </div>

      <div className="flex gap-2 pt-2 border-t border-border/30">
        <select
          value={task.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="flex-1 text-sm px-3 py-2 border border-input rounded-lg bg-background/50 text-foreground hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <button
          onClick={handleDelete}
          className="group/del p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-200"
        >
          <Trash2 className="w-4 h-4 transition-transform group-hover/del:scale-110" />
        </button>
      </div>
    </div>
  )
}
