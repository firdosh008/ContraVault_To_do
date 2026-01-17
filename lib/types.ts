export interface Task {
  id: string
  title: string
  description: string | null
  status: "todo" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  due_date: string | null
  category_id: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  color: string
  created_at: string
}

export interface Tag {
  id: string
  name: string
  created_at: string
}

export interface TaskTag {
  task_id: string
  tag_id: string
}
