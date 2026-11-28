import { createSlice } from '@reduxjs/toolkit';
import {
  getAllPosts,
  createPost,
  deletePost,
  incrementPostLike,
  getAllComments,
  postComment,
  deleteComment,
} from '../actions/postActions';

const initialState = {
  posts: [],
  postFetched: false,
  isLoading: false,
  isError: false,
  message: '',
  comments: [],
  postId: null,
  isCommentLoading: false,
};

const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearComments: (state) => {
      state.comments = [];
      state.postId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all posts
      .addCase(getAllPosts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload.posts || [];
        state.postFetched = true;
      })
      .addCase(getAllPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Create post
      .addCase(createPost.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.post) {
          state.posts.unshift(action.payload.post);
        }
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Delete post (soft delete in feed)
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((p) => p._id !== action.payload.post_id);
      })

      // Increment / toggle like
      .addCase(incrementPostLike.fulfilled, (state, action) => {
        const { post_id, likes, likedBy } = action.payload;
        const post = state.posts.find((p) => p._id === post_id);
        if (post) {
          post.likes = likes;
          post.likedBy = likedBy;
        }
      })

      // Get comments
      .addCase(getAllComments.pending, (state, action) => {
        state.isCommentLoading = true;
        state.postId = action.meta.arg.post_id;
      })
      .addCase(getAllComments.fulfilled, (state, action) => {
        state.isCommentLoading = false;
        state.comments = action.payload.comments || [];
        state.postId = action.payload.post_id;
      })
      .addCase(getAllComments.rejected, (state, action) => {
        state.isCommentLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Post comment
      .addCase(postComment.fulfilled, (state, action) => {
        if (action.payload.comment) {
          state.comments.push(action.payload.comment);
        }
      })

      // Delete comment
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.comments = state.comments.filter((c) => c._id !== action.payload.comment_id);
      });
  },
});

export const { clearComments } = postSlice.actions;
export default postSlice.reducer;
