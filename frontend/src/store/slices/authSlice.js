import { createSlice } from '@reduxjs/toolkit';
import {
  loginUser,
  registerUser,
  getAboutUser,
  getAllUsers,
  getConnectionsRequest,
  getMyConnectionRequests,
  acceptConnection,
  updateUserData,
  updateProfileData,
  updateProfilePicture,
  deleteProfilePicture,
} from '../actions/authActions';

const initialState = {
  user: null,
  profile: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '',
  profileFetched: false,
  isLoading: false,
  isError: false,
  isSuccess: false,
  loggedIn: false,
  message: '',
  connections: [],
  connectionRequests: [],
  sentRequests: [],
  all_users: [],
  all_profiles_fetched: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = '';
    },
    setToken: (state, action) => {
      state.token = action.payload;
      state.loggedIn = !!action.payload;
    },
    logoutUser: (state) => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
      state.user = null;
      state.profile = null;
      state.token = '';
      state.loggedIn = false;
      state.profileFetched = false;
      state.connections = [];
      state.connectionRequests = [];
      state.sentRequests = [];
      state.all_users = [];
      state.all_profiles_fetched = false;
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.loggedIn = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.profile = action.payload.profile;
        state.profileFetched = true;
        state.message = action.payload.message;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || 'Login failed';
      })

      // Register
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.loggedIn = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.profile = action.payload.profile;
        state.profileFetched = true;
        state.message = action.payload.message;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || 'Registration failed';
      })

      // Get current user and profile
      .addCase(getAboutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAboutUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.profile = action.payload.profile;
        state.profileFetched = true;
        state.loggedIn = true;
      })
      .addCase(getAboutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Get all users
      .addCase(getAllUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.all_users = action.payload.users || action.payload.profiles || [];
        state.all_profiles_fetched = true;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // Connection requests received
      .addCase(getMyConnectionRequests.fulfilled, (state, action) => {
        state.connectionRequests = action.payload.requests || [];
        state.connections = action.payload.network || [];
      })

      // Sent requests
      .addCase(getConnectionsRequest.fulfilled, (state, action) => {
        state.sentRequests = action.payload.requests || [];
      })

      // Accept connection
      .addCase(acceptConnection.fulfilled, (state, action) => {
        const { requestId } = action.payload;
        state.connectionRequests = state.connectionRequests.filter(
          (req) => req._id !== requestId
        );
      })

      // Update user details
      .addCase(updateUserData.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.user = action.payload.user;
        }
      })

      // Update profile
      .addCase(updateProfileData.fulfilled, (state, action) => {
        if (action.payload.profile) {
          state.profile = action.payload.profile;
        }
      })

      // Update profile picture
      .addCase(updateProfilePicture.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.user = action.payload.user;
        } else if (action.payload.profilePicture && state.user) {
          state.user.profilePicture = action.payload.profilePicture;
        }
      })

      // Delete profile picture
      .addCase(deleteProfilePicture.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.user = action.payload.user;
        } else if (state.user) {
          state.user.profilePicture = 'default.jpg';
          state.user.profilePictureId = '';
        }
      });
  },
});

export const { reset, setToken, logoutUser } = authSlice.actions;
export default authSlice.reducer;
