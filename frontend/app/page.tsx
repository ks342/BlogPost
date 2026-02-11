"use client"

import { useEffect, useState, useCallback } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { postsApi, Post, Pagination as PaginationType } from "@/lib/api"
import { PostCard } from "@/components/blog/PostCard"
import { PostCardSkeleton } from "@/components/blog/PostCardSkeleton"
import { Pagination } from "@/components/blog/Pagination"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, X, PenSquare } from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [posts, setPosts] = useState<Post[]>([])
  const [pagination, setPagination] = useState<PaginationType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "")
  
  const page = parseInt(searchParams.get("page") || "1")
  const search = searchParams.get("search") || ""
  const tag = searchParams.get("tag") || ""
  const sort = searchParams.get("sort") || "-publishedAt"

  const fetchPosts = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await postsApi.getPublished({ page, search, tag, sort })
      setPosts(data.posts)
      setPagination(data.pagination)
    } catch (error) {
      console.error("Failed to fetch posts:", error)
    } finally {
      setIsLoading(false)
    }
  }, [page, search, tag, sort])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString())
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })

    // Reset page when changing filters
    if (!updates.page) {
      params.delete("page")
    }

    router.push(`/?${params.toString()}`)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams({ search: searchInput, page: null })
  }

  const handlePageChange = (newPage: number) => {
    updateParams({ page: newPage.toString() })
  }

  const handleSortChange = (newSort: string) => {
    updateParams({ sort: newSort, page: null })
  }

  const clearTag = () => {
    updateParams({ tag: null, page: null })
  }

  const clearSearch = () => {
    setSearchInput("")
    updateParams({ search: null, page: null })
  }

  return (
    <div className="container py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to BlogPlatform</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Discover stories, thinking, and expertise from writers on any topic.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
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
        
        <Select value={sort} onValueChange={handleSortChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-publishedAt">Newest first</SelectItem>
            <SelectItem value="publishedAt">Oldest first</SelectItem>
            <SelectItem value="-title">Title (Z-A)</SelectItem>
            <SelectItem value="title">Title (A-Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters */}
      {(search || tag) && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-sm text-muted-foreground">Filters:</span>
          {search && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: {search}
              <X className="h-3 w-3 cursor-pointer" onClick={clearSearch} />
            </Badge>
          )}
          {tag && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Tag: {tag}
              <X className="h-3 w-3 cursor-pointer" onClick={clearTag} />
            </Badge>
          )}
        </div>
      )}

      {/* Posts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[...Array(6)].map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
          
          {pagination && (
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <PenSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">No posts found</h2>
          <p className="text-muted-foreground mb-4">
            {search || tag
              ? "Try adjusting your search or filters"
              : "Be the first to write a post!"}
          </p>
        </div>
      )}
    </div>
  )
}
