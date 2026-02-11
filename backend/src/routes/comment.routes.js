const express = require('express');
const { body } = require('express-validator');
const commentController = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const commentValidation = [
  body('content')
    .trim()
    .notEmpty().withMessage('Comment content is required')
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters')
];

// Get comments for a post (public)
router.get('/post/:postId', commentController.getComments);

// Create comment (authenticated users)
router.post('/post/:postId', authenticate, commentValidation, commentController.createComment);

// Delete comment (comment author, post author, or admin)
router.delete('/:id', authenticate, commentController.deleteComment);

module.exports = router;
