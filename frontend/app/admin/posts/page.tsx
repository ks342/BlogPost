"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { adminApi, Post, Pagination as PaginationType, ApiError } from "@/lib/api"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pagination } from "@/components/blog/Pagination"
import { 
  Search, 
  Shield, 
  ArrowLeft,
  Loader2,
  FileText,
  MoreHorizontal,
  ExternalLink,
  RotateCcw,
  Trash2,
  Eye
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function AdminPostsPage() {
  const { user: currentUser } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [pagination, setPagination] = useState<PaginationType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [includeDeleted, setIncludeDeleted] = useState(false)
  const [page, setPage] = useState(1)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchPosts = useCallback(async () => {
    setIsLoading(true)
    try {
      const params: { page: number; limit: number; search?: string; status?: string; includeDeleted?: boolean } = { 
        page, 
        limit: 10,
        includeDeleted
      }
      if (search) params.search = search
      if (statusFilter !== "all") params.status = statusFilter
      
      const data = await adminApi.getAllPosts(params)
      setPosts(data.posts)
      setPagination(data.pagination)
    } catch (error) {
      console.error("Failed to fetch posts:", error)
    } finally {
      setIsLoading(false)
    }
  }, [page, search, statusFilter, includeDeleted])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  const handleRestore = async (post: Post) => {
    setActionLoading(post._id)
    try {
      await adminApi.restorePost(post._id)
      fetchPosts()
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message)
      }
    } finally {
      setActionLoading(null)
    }
  }

  const handlePermanentDelete = async (post: Post) => {
    if (!confirm(`Are you sure you want to PERMANENTLY delete "${post.title}"? This cannot be undone.`)) return

    setActionLoading(post._id)
    try {
      await adminApi.permanentDeletePost(post._id)
      fetchPosts()
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message)
      }
    } finally {
      setActionLoading(null)
    }
  }

  // Check if user is admin
  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="container py-16 text-center">
        <Shield className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          You don&apos;t have permission to access this page.
        </p>
        <Link href="/dashboard">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Content Management</h1>
          <p className="text-muted-foreground">Manage all posts on the platform</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
        
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="PUBLISHED">Published</SelectItem>
            <SelectItem value="DRAFT">Drafts</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant={includeDeleted ? "default" : "outline"}
          onClick={() => { setIncludeDeleted(!includeDeleted); setPage(1); }}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {includeDeleted ? "Showing Deleted" : "Show Deleted"}
        </Button>
      </div>

      {/* Posts List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-64" />
                  <Skeleton className="h-4 w-48" />
                </div>
                <Skeleton className="h-8 w-24" />
              </div>
            </Card>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="space-y-4 mb-8">
            {posts.map((post) => (
              <Card key={post._id} className={`p-4 ${post.isDeleted ? 'opacity-60 bg-red-50' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold truncate">{post.title}</span>
                      <Badge variant={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                        {post.status}
                      </Badge>
                      {post.isDeleted && (
                        <Badge variant="destructive">Deleted</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>by {post.author?.name || 'Unknown'}</span>
                      <span>Updated {formatDate(post.updatedAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {actionLoading === post._id ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {post.status === 'PUBLISHED' && !post.isDeleted && (
                            <DropdownMenuItem asChild>
                              <Link href={`/blog/${post.slug}`} target="_blank">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Post
                              </Link>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/posts/${post._id}/edit`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Edit Post
                            </Link>
                          </DropdownMenuItem>
                          {post.isDeleted && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleRestore(post)}>
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Restore
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={() => handlePermanentDelete(post)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Permanently
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">No posts found</h2>
          <p className="text-muted-foreground">
            {search ? "Try a different search term" : "No posts on the platform yet"}
          </p>
        </div>
      )}
    </div>
  )
}
