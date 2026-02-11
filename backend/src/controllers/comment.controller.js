const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// Get comments for a post
exports.getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Check if post exists and is published
    const post = await Post.findById(postId);
    if (!post || post.isDeleted || post.status !== 'PUBLISHED') {
      return res.status(404).json({ message: 'Post not found' });
    }

    const [comments, total] = await Promise.all([
      Comment.find({ post: postId })
        .populate('author', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments({ post: postId })
    ]);

    res.json({
      comments,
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

// Create comment
exports.createComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { postId } = req.params;
    const { content } = req.body;

    // Check if post exists and is published
    const post = await Post.findById(postId);
    if (!post || post.isDeleted || post.status !== 'PUBLISHED') {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = new Comment({
      content,
      post: postId,
      author: req.user._id
    });

    await comment.save();
    await comment.populate('author', 'name email');

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    next(error);
  }
};

// Delete comment
exports.deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id).populate('post');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check permissions: comment author, post author, or admin
    const isCommentAuthor = comment.author.equals(req.user._id);
    const isPostAuthor = comment.post.author.equals(req.user._id);
    const isAdmin = req.user.role === 'ADMIN';

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Comment.findByIdAndDelete(id);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
