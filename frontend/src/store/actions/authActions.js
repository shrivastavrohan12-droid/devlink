import { createAsyncThunk } from '@reduxjs/toolkit';
import { clientServer } from '@/config';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/login', userData);
      if (response.data?.token) {
        localStorage.setItem('token', response.data.token);
      }
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check credentials.';
      return rejectWithValue(msg);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/register', userData);
      if (response.data?.token) {
        localStorage.setItem('token', response.data.token);
      }
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed.';
      return rejectWithValue(msg);
    }
  }
);

export const getAboutUser = createAsyncThunk(
  'auth/getAboutUser',
  async (token, { rejectWithValue }) => {
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await clientServer.get('/get_user_and_profile', config);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch user profile.';
      return rejectWithValue(msg);
    }
  }
);

export const getAllUsers = createAsyncThunk(
  'auth/getAllUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await clientServer.get('/user/get_all_users');
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch users.';
      return rejectWithValue(msg);
    }
  }
);

export const sendConnectionRequest = createAsyncThunk(
  'auth/sendConnectionRequest',
  async ({ connectionId }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/user/send_connection_request', { connectionId });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not send connection request.';
      return rejectWithValue(msg);
    }
  }
);

export const getConnectionsRequest = createAsyncThunk(
  'auth/getConnectionsRequest',
  async (_, { rejectWithValue }) => {
    try {
      const response = await clientServer.get('/user/getConnectionRequests');
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch sent requests.';
      return rejectWithValue(msg);
    }
  }
);

export const getMyConnectionRequests = createAsyncThunk(
  'auth/getMyConnectionRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await clientServer.get('/user/user_connection_request');
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not fetch received requests.';
      return rejectWithValue(msg);
    }
  }
);

export const acceptConnection = createAsyncThunk(
  'auth/acceptConnection',
  async ({ requestId, action }, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/user/accept_connection_request', { requestId, action });
      return { ...response.data, requestId, action };
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not process request.';
      return rejectWithValue(msg);
    }
  }
);

export const updateUserData = createAsyncThunk(
  'auth/updateUserData',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/user_update', userData);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not update user details.';
      return rejectWithValue(msg);
    }
  }
);

export const updateProfileData = createAsyncThunk(
  'auth/updateProfileData',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/update_profile_data', profileData);
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not update profile.';
      return rejectWithValue(msg);
    }
  }
);

export const updateProfilePicture = createAsyncThunk(
  'auth/updateProfilePicture',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await clientServer.post('/update_profile_picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not upload profile picture.';
      return rejectWithValue(msg);
    }
  }
);

export const deleteProfilePicture = createAsyncThunk(
  'auth/deleteProfilePicture',
  async (_, { rejectWithValue }) => {
    try {
      const response = await clientServer.delete('/delete_profile_picture');
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || 'Could not delete profile picture.';
      return rejectWithValue(msg);
    }
  }
);

export { reset, setToken, logoutUser } from '../slices/authSlice';
