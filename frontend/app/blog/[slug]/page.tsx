import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { postsApi } from "@/lib/api"
import { formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Calendar, ArrowLeft, User } from "lucide-react"
import { MarkdownContent } from "@/components/blog/MarkdownContent"
import { CommentsSection } from "@/components/blog/CommentsSection"

interface BlogPostPageProps {
  params: { slug: string }
}

async function getPost(slug: string) {
  try {
    const { post } = await postsApi.getBySlug(slug)
    return post
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const post = await getPost(params.slug)
  
  if (!post) {
    return {
      title: "Post Not Found",
    }
  }

  return {
    title: post.title,
    description: post.excerpt || post.content.substring(0, 160),
    keywords: post.tags,
    authors: [{ name: post.author?.name }],
    openGraph: {
      title: post.title,
      description: post.excerpt || post.content.substring(0, 160),
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author?.name || "Unknown"],
      tags: post.tags,
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getPost(params.slug)

  if (!post) {
    notFound()
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <article className="container py-8 max-w-4xl">
      {/* Back button */}
      <Link href="/">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to posts
        </Button>
      </Link>

      {/* Post header */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
        
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-6">
          <div className="flex items-center gap-2">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {getInitials(post.author?.name || 'U')}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-foreground">{post.author?.name || 'Unknown'}</p>
              <p className="text-sm">{post.author?.email}</p>
            </div>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {formatDate(post.publishedAt || post.createdAt)}
          </div>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link key={tag} href={`/?tag=${tag}`}>
                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Post content */}
      <div className="prose dark:prose-invert max-w-none mb-12">
        <MarkdownContent content={post.content} />
      </div>

      {/* Divider */}
      <hr className="my-8" />

      {/* Comments section */}
      <CommentsSection postId={post._id} postAuthorId={post.author?._id || post.author?.id || ''} />
    </article>
  )
}
