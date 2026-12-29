import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const createSession = createAsyncThunk(
  'session/createSession',
  async (sessionData, { rejectWithValue }) => {
    try {
      const response = await api.post('/sessions', sessionData);
      return response.data.data.session;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create session');
    }
  }
);

export const fetchUpcomingSessions = createAsyncThunk(
  'session/fetchUpcoming',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/sessions/upcoming');
      return response.data.data.sessions;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch sessions');
    }
  }
);

export const fetchGroupSessions = createAsyncThunk(
  'session/fetchGroupSessions',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/sessions/group/${groupId}`);
      return response.data.data.sessions;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch group sessions');
    }
  }
);

export const joinSession = createAsyncThunk(
  'session/joinSession',
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/sessions/${sessionId}/join`);
      return response.data.data.session;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to join session');
    }
  }
);

const initialState = {
  upcomingSessions: [],
  groupSessions: [],
  isLoading: false,
  error: null,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    clearSessionError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch upcoming
      .addCase(fetchUpcomingSessions.pending, (state) => { state.isLoading = true; })
      .addCase(fetchUpcomingSessions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.upcomingSessions = action.payload;
      })
      .addCase(fetchUpcomingSessions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch group sessions
      .addCase(fetchGroupSessions.pending, (state) => { state.isLoading = true; })
      .addCase(fetchGroupSessions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.groupSessions = action.payload;
      })
      .addCase(fetchGroupSessions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create
      .addCase(createSession.fulfilled, (state, action) => {
        state.upcomingSessions.push(action.payload);
        // sort by date/time
        state.upcomingSessions.sort((a, b) => new Date(a.date) - new Date(b.date));
      })

      // Join
      .addCase(joinSession.fulfilled, (state, action) => {
        const index = state.upcomingSessions.findIndex(s => s._id === action.payload._id);
        if (index !== -1) {
          state.upcomingSessions[index] = action.payload;
        }
      });
  },
});

export const { clearSessionError } = sessionSlice.actions;
export default sessionSlice.reducer;
