"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { MarkdownContent } from "@/components/blog/MarkdownContent"
import { Loader2, X, Eye, Edit, Save } from "lucide-react"

interface PostEditorProps {
  initialData?: {
    title: string
    content: string
    excerpt: string
    tags: string[]
    status: "DRAFT" | "PUBLISHED"
  }
  onSubmit: (data: {
    title: string
    content: string
    excerpt: string
    tags: string[]
    status: "DRAFT" | "PUBLISHED"
  }) => Promise<void>
  isSubmitting: boolean
  isEditing?: boolean
}

export function PostEditor({
  initialData,
  onSubmit,
  isSubmitting,
  isEditing = false,
}: PostEditorProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [content, setContent] = useState(initialData?.content || "")
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "")
  const [tags, setTags] = useState<string[]>(initialData?.tags || [])
  const [tagInput, setTagInput] = useState("")
  const [showPreview, setShowPreview] = useState(false)

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase()
      if (newTag && !tags.includes(newTag)) {
        setTags([...tags, newTag])
      }
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleSubmit = async (status: "DRAFT" | "PUBLISHED") => {
    await onSubmit({
      title,
      content,
      excerpt,
      tags,
      status,
    })
  }

  const isValid = title.trim().length >= 3 && content.trim().length > 0

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="Enter post title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-lg"
        />
      </div>

      {/* Content with Preview Toggle */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="content">Content (Markdown)</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? (
              <>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </>
            )}
          </Button>
        </div>
        
        {showPreview ? (
          <Card className="p-6 min-h-[300px]">
            {content ? (
              <MarkdownContent content={content} />
            ) : (
              <p className="text-muted-foreground italic">Nothing to preview yet...</p>
            )}
          </Card>
        ) : (
          <Textarea
            id="content"
            placeholder="Write your post content in Markdown..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[300px] font-mono"
          />
        )}
      </div>

      {/* Excerpt */}
      <div className="space-y-2">
        <Label htmlFor="excerpt">
          Excerpt <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="excerpt"
          placeholder="Brief summary of your post..."
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
        />
        <p className="text-xs text-muted-foreground">
          If left empty, an excerpt will be auto-generated from your content.
        </p>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          placeholder="Add tags (press Enter or comma to add)..."
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleAddTag}
        />
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                {tag}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => handleRemoveTag(tag)}
                />
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 pt-4 border-t">
        <Button
          onClick={() => handleSubmit("DRAFT")}
          variant="outline"
          disabled={isSubmitting || !isValid}
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="h-4 w-4 mr-2" />
          Save as Draft
        </Button>
        <Button
          onClick={() => handleSubmit("PUBLISHED")}
          disabled={isSubmitting || !isValid}
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Update & Publish" : "Publish"}
        </Button>
      </div>

      {!isValid && (
        <p className="text-sm text-muted-foreground">
          * Title must be at least 3 characters and content is required
        </p>
      )}
    </div>
  )
}
