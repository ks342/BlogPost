const { validationResult } = require('express-validator');
const User = require('../models/User');
const Post = require('../models/Post');

// Get all users
exports.getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, role } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (role && ['AUTHOR', 'ADMIN'].includes(role)) {
      query.role = role;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    // Add post count for each user
    const usersWithPostCount = await Promise.all(
      users.map(async (user) => {
        const postCount = await Post.countDocuments({ 
          author: user._id, 
          isDeleted: false 
        });
        return { ...user, postCount };
      })
    );

    res.json({
      users: usersWithPostCount,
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

// Update user role
exports.updateUserRole = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const { role } = req.body;

    // Prevent admin from changing their own role
    if (req.user._id.equals(id)) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({
      message: 'User role updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all posts (including drafts and deleted)
exports.getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, status, includeDeleted } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    if (status && ['DRAFT', 'PUBLISHED'].includes(status)) {
      query.status = status;
    }

    // Only include deleted posts if explicitly requested
    if (includeDeleted !== 'true') {
      query.isDeleted = false;
    }

    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate('author', 'name email')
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

// Restore deleted post
exports.restorePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (!post.isDeleted) {
      return res.status(400).json({ message: 'Post is not deleted' });
    }

    post.isDeleted = false;
    await post.save();

    res.json({
      message: 'Post restored successfully',
      post
    });
  } catch (error) {
    next(error);
  }
};

// Permanently delete post
exports.permanentDeletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await Post.findByIdAndDelete(id);

    res.json({ message: 'Post permanently deleted' });
  } catch (error) {
    next(error);
  }
};

// Get dashboard stats
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPosts,
      publishedPosts,
      draftPosts,
      deletedPosts
    ] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments({ isDeleted: false }),
      Post.countDocuments({ status: 'PUBLISHED', isDeleted: false }),
      Post.countDocuments({ status: 'DRAFT', isDeleted: false }),
      Post.countDocuments({ isDeleted: true })
    ]);

    res.json({
      stats: {
        totalUsers,
        totalPosts,
        publishedPosts,
        draftPosts,
        deletedPosts
      }
    });
  } catch (error) {
    next(error);
  }
};
