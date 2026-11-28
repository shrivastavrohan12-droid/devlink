const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { uploadPostImage } = require('../middleware/upload');
const postsController = require('../controllers/posts.controller');

// Feed posts
router.get('/posts', postsController.getAllPosts);
router.post('/post', authMiddleware, uploadPostImage, postsController.createPost);
router.post('/delete_post', authMiddleware, postsController.deletePost);

// Comments
router.post('/comments', postsController.getComments);
router.post('/comment', authMiddleware, postsController.addComment);
router.post('/delete_comment', authMiddleware, postsController.deleteComment);

// Likes
router.post('/increment_post_likes', authMiddleware, postsController.togglePostLikes);

module.exports = router;
