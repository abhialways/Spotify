import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

// Services
import { socialService } from '../../services/social';

// Interfaces
import type { RootState } from '../store';
import type { User } from '../../interfaces/user';
import type { Playlist } from '../../interfaces/playlists';

const initialState: {
  followedUsers: User[];
  userPlaylists: Record<string, Playlist[]>;
  isLoading: boolean;
  error: string | null;
} = {
  followedUsers: [],
  userPlaylists: {},
  isLoading: false,
  error: null,
};

export const fetchFollowedUsers = createAsyncThunk(
  'social/fetchFollowedUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await socialService.getFollowedUsers({ limit: 50 });
      return response.data.users.items;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch followed users');
    }
  }
);

export const fetchUserPlaylists = createAsyncThunk(
  'social/fetchUserPlaylists',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await socialService.getUserPlaylists(userId, { limit: 20 });
      return { userId, playlists: response.data.items };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user playlists');
    }
  }
);

export const followUser = createAsyncThunk(
  'social/followUser',
  async (userId: string, { rejectWithValue, dispatch }) => {
    try {
      await socialService.followUsers([userId]);
      // Refresh the followed users list
      dispatch(fetchFollowedUsers());
      return userId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to follow user');
    }
  }
);

export const unfollowUser = createAsyncThunk(
  'social/unfollowUser',
  async (userId: string, { rejectWithValue, dispatch }) => {
    try {
      await socialService.unfollowUsers([userId]);
      // Refresh the followed users list
      dispatch(fetchFollowedUsers());
      return userId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unfollow user');
    }
  }
);

const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch followed users
    builder.addCase(fetchFollowedUsers.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchFollowedUsers.fulfilled, (state, action) => {
      state.isLoading = false;
      state.followedUsers = action.payload;
    });
    builder.addCase(fetchFollowedUsers.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Fetch user playlists
    builder.addCase(fetchUserPlaylists.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchUserPlaylists.fulfilled, (state, action) => {
      state.isLoading = false;
      const { userId, playlists } = action.payload;
      state.userPlaylists[userId] = playlists;
    });
    builder.addCase(fetchUserPlaylists.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Follow user
    builder.addCase(followUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(followUser.fulfilled, (state) => {
      state.isLoading = false;
    });
    builder.addCase(followUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Unfollow user
    builder.addCase(unfollowUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(unfollowUser.fulfilled, (state) => {
      state.isLoading = false;
    });
    builder.addCase(unfollowUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  },
});

export const socialActions = {
  ...socialSlice.actions,
  fetchFollowedUsers,
  fetchUserPlaylists,
  followUser,
  unfollowUser,
};

export default socialSlice.reducer;