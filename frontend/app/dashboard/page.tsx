"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { postsApi, Post } from "@/lib/api"
import { formatDate } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { PenSquare, FileText, Eye, Clock, Plus } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()
  const [recentPosts, setRecentPosts] = useState<Post[]>([])
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [allData, publishedData, draftData] = await Promise.all([
          postsApi.getMyPosts({ limit: 5 }),
          postsApi.getMyPosts({ status: 'PUBLISHED', limit: 1 }),
          postsApi.getMyPosts({ status: 'DRAFT', limit: 1 })
        ])
        
        setRecentPosts(allData.posts)
        setStats({
          total: allData.pagination.total,
          published: publishedData.pagination.total,
          drafts: draftData.pagination.total
        })
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="text-muted-foreground">Here&apos;s an overview of your blog activity</p>
        </div>
        <Link href="/dashboard/posts/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats.total}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600">{stats.published}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-yellow-600">{stats.drafts}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Posts</CardTitle>
              <CardDescription>Your latest blog posts</CardDescription>
            </div>
            <Link href="/dashboard/posts">
              <Button variant="outline" size="sm">View all</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          ) : recentPosts.length > 0 ? (
            <div className="space-y-1">
              {recentPosts.map((post) => (
                <div
                  key={post._id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div>
                    <Link
                      href={`/dashboard/posts/${post._id}/edit`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {post.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(post.updatedAt)}
                    </p>
                  </div>
                  <Badge variant={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                    {post.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <PenSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">You haven&apos;t written any posts yet</p>
              <Link href="/dashboard/posts/new">
                <Button>Write your first post</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
