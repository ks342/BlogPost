"use client"

import Link from "next/link"
import { Post } from "@/lib/api"
import { formatDate } from "@/lib/utils"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar, User } from "lucide-react"

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-xs">
              {getInitials(post.author?.name || 'U')}
            </AvatarFallback>
          </Avatar>
          <span>{post.author?.name || 'Unknown'}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(post.publishedAt || post.createdAt)}
          </span>
        </div>
        <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
          <h2 className="text-xl font-semibold line-clamp-2">{post.title}</h2>
        </Link>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-muted-foreground line-clamp-3">
          {post.excerpt || post.content.substring(0, 150) + '...'}
        </p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        {post.tags?.slice(0, 3).map((tag) => (
          <Link key={tag} href={`/?tag=${tag}`}>
            <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
              {tag}
            </Badge>
          </Link>
        ))}
        {post.tags?.length > 3 && (
          <Badge variant="outline">+{post.tags.length - 3}</Badge>
        )}
      </CardFooter>
    </Card>
  )
}
