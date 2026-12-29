import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ─── Async Thunks ──────────────────────────────────────────────

export const fetchMyProfile = createAsyncThunk(
  'profile/fetchMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/profiles/me');
      return response.data.data.profile;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch profile'
      );
    }
  }
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await api.put('/profiles/me', profileData);
      return response.data.data.profile;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update profile'
      );
    }
  }
);

export const fetchMatches = createAsyncThunk(
  'profile/fetchMatches',
  async ({ limit, minScore } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit);
      if (minScore) params.append('minScore', minScore);
      const response = await api.get(`/matches?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch matches'
      );
    }
  }
);

export const fetchProfiles = createAsyncThunk(
  'profile/fetchProfiles',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(`/profiles?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch profiles'
      );
    }
  }
);

// ─── Slice ─────────────────────────────────────────────────────

const initialState = {
  myProfile: null,
  profiles: [],
  matches: [],
  totalCandidates: 0,
  pagination: null,
  isLoading: false,
  isMatchLoading: false,
  error: null,
  profileSetupStep: 0,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.error = null;
    },
    setProfileSetupStep(state, action) {
      state.profileSetupStep = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch My Profile
      .addCase(fetchMyProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myProfile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myProfile = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch Matches
      .addCase(fetchMatches.pending, (state) => {
        state.isMatchLoading = true;
        state.error = null;
      })
      .addCase(fetchMatches.fulfilled, (state, action) => {
        state.isMatchLoading = false;
        state.matches = action.payload.matches;
        state.totalCandidates = action.payload.totalCandidates;
      })
      .addCase(fetchMatches.rejected, (state, action) => {
        state.isMatchLoading = false;
        state.error = action.payload;
      })

      // Fetch Profiles
      .addCase(fetchProfiles.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProfiles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profiles = action.payload.profiles;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProfiles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProfileError, setProfileSetupStep } = profileSlice.actions;
export default profileSlice.reducer;
