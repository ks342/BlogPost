import Cookies from 'js-cookie'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface ApiOptions {
  method?: string
  body?: any
  headers?: Record<string, string>
  cache?: RequestCache
  next?: { revalidate?: number; tags?: string[] }
}

class ApiError extends Error {
  status: number
  errors?: any[]
  
  constructor(message: string, status: number, errors?: any[]) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

async function fetchApi<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, cache, next } = options
  
  const token = typeof window !== 'undefined' ? Cookies.get('token') : null
  
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    cache,
    next,
  }
  
  if (body) {
    config.body = JSON.stringify(body)
  }
  
  const response = await fetch(`${API_URL}${endpoint}`, config)
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new ApiError(data.message || 'An error occurred', response.status, data.errors)
  }
  
  return data
}

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    fetchApi<{ token: string; user: User; message: string }>('/auth/register', {
      method: 'POST',
      body: data,
    }),
  
  login: (data: { email: string; password: string }) =>
    fetchApi<{ token: string; user: User; message: string }>('/auth/login', {
      method: 'POST',
      body: data,
    }),
  
  getMe: () => fetchApi<{ user: User }>('/auth/me'),
}

// Posts API
export const postsApi = {
  getPublished: (params?: { page?: number; limit?: number; search?: string; tag?: string; sort?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.tag) searchParams.set('tag', params.tag)
    if (params?.sort) searchParams.set('sort', params.sort)
    
    return fetchApi<{ posts: Post[]; pagination: Pagination }>(`/posts?${searchParams}`, {
      cache: 'no-store',
    })
  },
  
  getBySlug: (slug: string) =>
    fetchApi<{ post: Post }>(`/posts/slug/${slug}`, { cache: 'no-store' }),
  
  getMyPosts: (params?: { page?: number; limit?: number; status?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.status) searchParams.set('status', params.status)
    
    return fetchApi<{ posts: Post[]; pagination: Pagination }>(`/posts/my?${searchParams}`)
  },
  
  getById: (id: string) => fetchApi<{ post: Post }>(`/posts/${id}`),
  
  create: (data: CreatePostData) =>
    fetchApi<{ post: Post; message: string }>('/posts', {
      method: 'POST',
      body: data,
    }),
  
  update: (id: string, data: UpdatePostData) =>
    fetchApi<{ post: Post; message: string }>(`/posts/${id}`, {
      method: 'PUT',
      body: data,
    }),
  
  togglePublish: (id: string) =>
    fetchApi<{ post: Post; message: string }>(`/posts/${id}/publish`, {
      method: 'PATCH',
    }),
  
  delete: (id: string) =>
    fetchApi<{ message: string }>(`/posts/${id}`, {
      method: 'DELETE',
    }),
}

// Comments API
export const commentsApi = {
  getForPost: (postId: string, params?: { page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    
    return fetchApi<{ comments: Comment[]; pagination: Pagination }>(`/comments/post/${postId}?${searchParams}`)
  },
  
  create: (postId: string, content: string) =>
    fetchApi<{ comment: Comment; message: string }>(`/comments/post/${postId}`, {
      method: 'POST',
      body: { content },
    }),
  
  delete: (id: string) =>
    fetchApi<{ message: string }>(`/comments/${id}`, {
      method: 'DELETE',
    }),
}

// Admin API
export const adminApi = {
  getUsers: (params?: { page?: number; limit?: number; search?: string; role?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.role) searchParams.set('role', params.role)
    
    return fetchApi<{ users: UserWithPostCount[]; pagination: Pagination }>(`/admin/users?${searchParams}`)
  },
  
  updateUserRole: (id: string, role: 'AUTHOR' | 'ADMIN') =>
    fetchApi<{ user: User; message: string }>(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: { role },
    }),
  
  getAllPosts: (params?: { page?: number; limit?: number; search?: string; status?: string; includeDeleted?: boolean }) => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.status) searchParams.set('status', params.status)
    if (params?.includeDeleted) searchParams.set('includeDeleted', 'true')
    
    return fetchApi<{ posts: Post[]; pagination: Pagination }>(`/admin/posts?${searchParams}`)
  },
  
  restorePost: (id: string) =>
    fetchApi<{ post: Post; message: string }>(`/admin/posts/${id}/restore`, {
      method: 'PATCH',
    }),
  
  permanentDeletePost: (id: string) =>
    fetchApi<{ message: string }>(`/admin/posts/${id}/permanent`, {
      method: 'DELETE',
    }),
  
  getStats: () => fetchApi<{ stats: DashboardStats }>('/admin/stats'),
}

// Types
export interface User {
  id: string
  _id?: string
  name: string
  email: string
  role: 'AUTHOR' | 'ADMIN'
  createdAt?: string
}

export interface UserWithPostCount extends User {
  postCount: number
}

export interface Post {
  _id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  status: 'DRAFT' | 'PUBLISHED'
  tags: string[]
  author: User
  isDeleted: boolean
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Comment {
  _id: string
  content: string
  post: string | Post
  author: User
  createdAt: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface DashboardStats {
  totalUsers: number
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  deletedPosts: number
}

export interface CreatePostData {
  title: string
  content: string
  excerpt?: string
  status?: 'DRAFT' | 'PUBLISHED'
  tags?: string[]
}

export interface UpdatePostData {
  title?: string
  content?: string
  excerpt?: string
  status?: 'DRAFT' | 'PUBLISHED'
  tags?: string[]
}

export { ApiError }
