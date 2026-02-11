const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require ADMIN role
router.use(authenticate, authorize('ADMIN'));

// User management
router.get('/users', adminController.getUsers);
router.put('/users/:id/role', [
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['AUTHOR', 'ADMIN']).withMessage('Role must be AUTHOR or ADMIN')
], adminController.updateUserRole);

// Post management
router.get('/posts', adminController.getAllPosts);
router.patch('/posts/:id/restore', adminController.restorePost);
router.delete('/posts/:id/permanent', adminController.permanentDeletePost);

// Dashboard stats
router.get('/stats', adminController.getStats);

module.exports = router;
