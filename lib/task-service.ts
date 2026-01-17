import { createClient } from "./supabase-server"
import type { Task, Category, Tag } from "./types"

export async function getTasks(status?: string) {
  const supabase = await createClient()

  let query = supabase.from("tasks").select("*")

  if (status) {
    query = query.eq("status", status)
  }

  const { data, error } = await query.order("created_at", {
    ascending: false,
  })

  if (error) throw error
  return data as Task[]
}

export async function getTaskById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("tasks").select("*").eq("id", id).single()

  if (error) throw error
  return data as Task
}

export async function createTask(task: Omit<Task, "id" | "created_at" | "updated_at">) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("tasks").insert([task]).select().single()

  if (error) throw error
  return data as Task
}

export async function updateTask(id: string, updates: Partial<Task>) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("tasks").update(updates).eq("id", id).select().single()

  if (error) throw error
  return data as Task
}

export async function deleteTask(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("tasks").delete().eq("id", id)

  if (error) throw error
}

export async function getCategories() {
  const supabase = await createClient()

  const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data as Category[]
}

export async function createCategory(name: string, color: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("categories").insert([{ name, color }]).select().single()

  if (error) throw error
  return data as Category
}

export async function getTags() {
  const supabase = await createClient()

  const { data, error } = await supabase.from("tags").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data as Tag[]
}

export async function createTag(name: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("tags").insert([{ name }]).select().single()

  if (error) throw error
  return data as Tag
}

export async function addTagToTask(taskId: string, tagId: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("tasks_tags").insert([{ task_id: taskId, tag_id: tagId }])

  if (error) throw error
}

export async function removeTagFromTask(taskId: string, tagId: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("tasks_tags").delete().eq("task_id", taskId).eq("tag_id", tagId)

  if (error) throw error
}
