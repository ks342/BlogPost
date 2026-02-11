const express = require('express');
const { body } = require('express-validator');
const postController = require('../controllers/post.controller');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const postValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  body('content')
    .notEmpty().withMessage('Content is required'),
  body('status')
    .optional()
    .isIn(['DRAFT', 'PUBLISHED']).withMessage('Status must be DRAFT or PUBLISHED'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('excerpt')
    .optional()
    .isLength({ max: 500 }).withMessage('Excerpt cannot exceed 500 characters')
];

// Public routes
router.get('/', postController.getPublishedPosts);
router.get('/slug/:slug', optionalAuth, postController.getPostBySlug);

// Protected routes
router.get('/my', authenticate, postController.getMyPosts);
router.get('/:id', authenticate, postController.getPostById);
router.post('/', authenticate, authorize('AUTHOR', 'ADMIN'), postValidation, postController.createPost);
router.put('/:id', authenticate, authorize('AUTHOR', 'ADMIN'), postValidation, postController.updatePost);
router.patch('/:id/publish', authenticate, authorize('AUTHOR', 'ADMIN'), postController.togglePublish);
router.delete('/:id', authenticate, authorize('AUTHOR', 'ADMIN'), postController.deletePost);

module.exports = router;
