"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { postsApi, ApiError } from "@/lib/api"
import { PostEditor } from "@/components/dashboard/PostEditor"

export default function NewPostPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (data: {
    title: string
    content: string
    excerpt: string
    tags: string[]
    status: "DRAFT" | "PUBLISHED"
  }) => {
    setIsSubmitting(true)
    setError("")

    try {
      const { post } = await postsApi.create(data)
      router.push(`/dashboard/posts/${post._id}/edit`)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError("Failed to create post")
      }
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Create New Post</h1>
      
      {error && (
        <div className="p-4 mb-6 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <PostEditor
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
