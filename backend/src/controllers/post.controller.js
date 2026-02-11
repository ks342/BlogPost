const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const { generateUniqueSlug } = require('../utils/generateSlug');

// Get all published posts (public)
exports.getPublishedPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, tag, sort = '-publishedAt' } = req.query;

    // Build query
    const query = { status: 'PUBLISHED', isDeleted: false };

    // Search by title or content
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tag
    if (tag) {
      query.tags = tag.toLowerCase();
    }

    // Get posts with pagination
    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate('author', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(query)
    ]);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single post by slug (public)
exports.getPostBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    
    const query = { slug, isDeleted: false };
    
    // If user is authenticated and is ADMIN or the author, they can see drafts
    if (!req.user) {
      query.status = 'PUBLISHED';
    }

    const post = await Post.findOne(query)
      .populate('author', 'name email');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if draft and user has permission
    if (post.status === 'DRAFT') {
      if (!req.user || (req.user.role !== 'ADMIN' && !post.author._id.equals(req.user._id))) {
        return res.status(404).json({ message: 'Post not found' });
      }
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
};

// Get current user's posts
exports.getMyPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const query = { author: req.user._id, isDeleted: false };
    
    if (status && ['DRAFT', 'PUBLISHED'].includes(status)) {
      query.status = status;
    }

    const [posts, total] = await Promise.all([
      Post.find(query)
        .sort('-updatedAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(query)
    ]);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create new post
exports.createPost = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { title, content, excerpt, status, tags } = req.body;

    // Generate unique slug
    const slug = await generateUniqueSlug(title, Post);

    const post = new Post({
      title,
      slug,
      content,
      excerpt,
      status: status || 'DRAFT',
      tags: tags || [],
      author: req.user._id
    });

    await post.save();
    await post.populate('author', 'name email');

    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Update post
exports.updatePost = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const { title, content, excerpt, status, tags } = req.body;

    const post = await Post.findById(id);

    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership (unless ADMIN)
    if (req.user.role !== 'ADMIN' && !post.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update fields
    if (title && title !== post.title) {
      post.title = title;
      post.slug = await generateUniqueSlug(title, Post, post._id);
    }
    if (content !== undefined) post.content = content;
    if (excerpt !== undefined) post.excerpt = excerpt;
    if (status !== undefined) post.status = status;
    if (tags !== undefined) post.tags = tags;

    await post.save();
    await post.populate('author', 'name email');

    res.json({
      message: 'Post updated successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Toggle publish status
exports.togglePublish = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership (unless ADMIN)
    if (req.user.role !== 'ADMIN' && !post.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    post.status = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    
    if (post.status === 'PUBLISHED' && !post.publishedAt) {
      post.publishedAt = new Date();
    }

    await post.save();
    await post.populate('author', 'name email');

    res.json({
      message: `Post ${post.status === 'PUBLISHED' ? 'published' : 'unpublished'} successfully`,
      post
    });
  } catch (error) {
    next(error);
  }
};

// Soft delete post
exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership (unless ADMIN)
    if (req.user.role !== 'ADMIN' && !post.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    post.isDeleted = true;
    post.status = 'DRAFT'; // Unpublish when deleting
    await post.save();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Get single post by ID (for editing)
exports.getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id).populate('author', 'name email');

    if (!post || post.isDeleted) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership (unless ADMIN)
    if (req.user.role !== 'ADMIN' && !post.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
};
