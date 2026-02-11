"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { postsApi, Post, ApiError } from "@/lib/api"
import { PostEditor } from "@/components/dashboard/PostEditor"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface EditPostPageProps {
  params: { id: string }
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const router = useRouter()
  const [post, setPost] = useState<Post | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function fetchPost() {
      try {
        const { post } = await postsApi.getById(params.id)
        setPost(post)
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true)
        } else {
          setError("Failed to load post")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchPost()
  }, [params.id])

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
      const { post: updatedPost } = await postsApi.update(params.id, data)
      setPost(updatedPost)
      // Show success briefly
      setError("")
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError("Failed to update post")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container py-8 max-w-4xl">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Post Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The post you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to edit it.
        </p>
        <Link href="/dashboard/posts">
          <Button>Back to Posts</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/posts">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Edit Post</h1>
      </div>
      
      {error && (
        <div className="p-4 mb-6 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      {post && (
        <PostEditor
          initialData={{
            title: post.title,
            content: post.content,
            excerpt: post.excerpt || "",
            tags: post.tags,
            status: post.status,
          }}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isEditing
        />
      )}
    </div>
  )
}
