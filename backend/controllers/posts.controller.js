const Post = require('../models/post.model');
const Comment = require('../models/comment.model');
const { cloudinary } = require('../config/cloudinary');

/**
 * Get all active posts
 * GET /posts
 */
const getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ active: true })
      .populate('userId', 'name username profilePicture')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Posts fetched successfully',
      posts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new post
 * POST /post
 */
const createPost = async (req, res, next) => {
  try {
    const { body } = req.body;
    let media = '';
    let mediaId = '';

    if (req.file) {
      media = req.file.path; // Cloudinary secure URL
      mediaId = req.file.filename; // Cloudinary public_id
    }

    if (!body && !media) {
      return res.status(400).json({ message: 'Post must contain text or an image.' });
    }

    const newPost = await Post.create({
      userId: req.user._id,
      body: body || '',
      media,
      mediaId,
      likes: 0,
      likedBy: [],
      active: true,
    });

    const populatedPost = await Post.findById(newPost._id).populate(
      'userId',
      'name username profilePicture'
    );

    return res.status(201).json({
      message: 'Post created successfully',
      post: populatedPost,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a post (Soft delete)
 * POST /delete_post
 */
const deletePost = async (req, res, next) => {
  try {
    const postId = req.body.post_id || req.body.postId;

    if (!postId) {
      return res.status(400).json({ message: 'post_id is required.' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    // Owner check
    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own posts.' });
    }

    // Delete associated Cloudinary image if present
    if (post.mediaId) {
      try {
        await cloudinary.uploader.destroy(post.mediaId);
      } catch (e) {
        console.error('Cloudinary post image deletion error:', e);
      }
      post.media = '';
      post.mediaId = '';
    }

    // Soft delete
    post.active = false;
    await post.save();

    return res.status(200).json({
      message: 'Post deleted successfully',
      postId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get comments for a post
 * POST /comments
 */
const getComments = async (req, res, next) => {
  try {
    const postId = req.body.post_id || req.body.postId;

    if (!postId) {
      return res.status(400).json({ message: 'post_id is required.' });
    }

    const comments = await Comment.find({ postId })
      .populate('userId', 'name username profilePicture')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      message: 'Comments fetched successfully',
      comments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a comment
 * POST /comment
 */
const addComment = async (req, res, next) => {
  try {
    const postId = req.body.post_id || req.body.postId;
    const { body } = req.body;

    if (!postId || !body || !body.trim()) {
      return res.status(400).json({ message: 'post_id and comment body are required.' });
    }

    const post = await Post.findOne({ _id: postId, active: true });
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const newComment = await Comment.create({
      userId: req.user._id,
      postId,
      body: body.trim(),
    });

    const populatedComment = await Comment.findById(newComment._id).populate(
      'userId',
      'name username profilePicture'
    );

    return res.status(201).json({
      message: 'Comment added successfully',
      comment: populatedComment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a comment (Owner of comment or owner of post)
 * POST /delete_comment
 */
const deleteComment = async (req, res, next) => {
  try {
    const commentId = req.body.comment_id || req.body.commentId;

    if (!commentId) {
      return res.status(400).json({ message: 'comment_id is required.' });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const post = await Post.findById(comment.postId);

    const isCommentOwner = comment.userId.toString() === req.user._id.toString();
    const isPostOwner = post && post.userId.toString() === req.user._id.toString();

    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ message: 'Unauthorized. You cannot delete this comment.' });
    }

    await Comment.findByIdAndDelete(commentId);

    return res.status(200).json({
      message: 'Comment deleted successfully',
      commentId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Increment / toggle post likes
 * POST /increment_post_likes
 */
const togglePostLikes = async (req, res, next) => {
  try {
    const postId = req.body.post_id || req.body.postId;

    if (!postId) {
      return res.status(400).json({ message: 'post_id is required.' });
    }

    const post = await Post.findOne({ _id: postId, active: true });
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const userIdStr = req.user._id.toString();
    const alreadyLikedIndex = post.likedBy.findIndex((id) => id.toString() === userIdStr);

    if (alreadyLikedIndex > -1) {
      // User already liked -> unlike
      post.likedBy.splice(alreadyLikedIndex, 1);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      // User has not liked -> like
      post.likedBy.push(req.user._id);
      post.likes = post.likes + 1;
    }

    await post.save();

    return res.status(200).json({
      message: 'Likes updated successfully',
      likes: post.likes,
      likedBy: post.likedBy,
      postId: post._id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPosts,
  createPost,
  deletePost,
  getComments,
  addComment,
  deleteComment,
  togglePostLikes,
};
