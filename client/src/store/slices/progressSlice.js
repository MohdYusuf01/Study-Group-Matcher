import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchMyProgress = createAsyncThunk(
  'progress/fetchMyProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/progress/me');
      return response.data.data.progress;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch progress');
    }
  }
);

export const fetchLeaderboard = createAsyncThunk(
  'progress/fetchLeaderboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/progress/leaderboard');
      return response.data.data.leaderboard;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaderboard');
    }
  }
);

export const logStudySession = createAsyncThunk(
  'progress/logStudySession',
  async (durationMinutes, { rejectWithValue }) => {
    try {
      const response = await api.post('/progress/log', { durationMinutes });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to log study session');
    }
  }
);

const initialState = {
  myProgress: null,
  leaderboard: [],
  sessionSummary: null, // Shows the modal when leveled up or earned badges
  isLoading: false,
  error: null,
};

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    clearSessionSummary(state) {
      state.sessionSummary = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProgress.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMyProgress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myProgress = action.payload;
      })
      .addCase(fetchMyProgress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      .addCase(fetchLeaderboard.pending, (state) => { state.isLoading = true; })
      .addCase(fetchLeaderboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaderboard = action.payload;
      })
      
      .addCase(logStudySession.fulfilled, (state, action) => {
        state.myProgress = action.payload.progress;
        // Show summary if we earned xp or badges
        if (action.payload.sessionSummary.earnedXp > 0 || action.payload.sessionSummary.newBadgesUnlocked > 0) {
          state.sessionSummary = action.payload.sessionSummary;
        }
      });
  },
});

export const { clearSessionSummary } = progressSlice.actions;
export default progressSlice.reducer;
