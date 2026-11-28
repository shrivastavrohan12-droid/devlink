import { createAsyncThunk } from '@reduxjs/toolkit';
import { clientServer } from '@/config';

export const getAllPosts = createAsyncThunk(
  'posts/getAllPosts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await clientServer.get('/posts');
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch posts.';
      return rejectWithValue(msg);
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/post', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not create post.';
      return rejectWithValue(msg);
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async ({ post_id }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/delete_post', { post_id });
      return { ...response.data, post_id };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not delete post.';
      return rejectWithValue(msg);
    }
  }
);

export const incrementPostLike = createAsyncThunk(
  'posts/incrementPostLike',
  async ({ post_id }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/increment_post_likes', { post_id });
      return { ...response.data, post_id };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not update likes.';
      return rejectWithValue(msg);
    }
  }
);

export const getAllComments = createAsyncThunk(
  'posts/getAllComments',
  async ({ post_id }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/comments', { post_id });
      return { ...response.data, post_id };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch comments.';
      return rejectWithValue(msg);
    }
  }
);

export const postComment = createAsyncThunk(
  'posts/postComment',
  async ({ post_id, body }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/comment', { post_id, body });
      return { ...response.data, post_id };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not post comment.';
      return rejectWithValue(msg);
    }
  }
);

export const deleteComment = createAsyncThunk(
  'posts/deleteComment',
  async ({ comment_id, post_id }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/delete_comment', { comment_id });
      return { ...response.data, comment_id, post_id };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not delete comment.';
      return rejectWithValue(msg);
    }
  }
);
