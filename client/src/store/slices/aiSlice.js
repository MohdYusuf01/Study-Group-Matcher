import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const generateStudyPlan = createAsyncThunk(
  'ai/generateStudyPlan',
  async (planData, { rejectWithValue }) => {
    try {
      const response = await api.post('/ai/study-plan', planData);
      return response.data.data.plan;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate study plan');
    }
  }
);

export const solveDoubt = createAsyncThunk(
  'ai/solveDoubt',
  async (doubtData, { rejectWithValue }) => {
    try {
      const response = await api.post('/ai/doubt-solver', doubtData);
      return response.data.data.answer;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to solve doubt');
    }
  }
);

const initialState = {
  currentStudyPlan: null,
  doubtAnswer: null,
  isPlanLoading: false,
  isDoubtLoading: false,
  error: null,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    clearAiError(state) {
      state.error = null;
    },
    clearDoubtAnswer(state) {
      state.doubtAnswer = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Generate Study Plan
      .addCase(generateStudyPlan.pending, (state) => { state.isPlanLoading = true; })
      .addCase(generateStudyPlan.fulfilled, (state, action) => {
        state.isPlanLoading = false;
        state.currentStudyPlan = action.payload;
      })
      .addCase(generateStudyPlan.rejected, (state, action) => {
        state.isPlanLoading = false;
        state.error = action.payload;
      })

      // Solve Doubt
      .addCase(solveDoubt.pending, (state) => { state.isDoubtLoading = true; })
      .addCase(solveDoubt.fulfilled, (state, action) => {
        state.isDoubtLoading = false;
        state.doubtAnswer = action.payload;
      })
      .addCase(solveDoubt.rejected, (state, action) => {
        state.isDoubtLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAiError, clearDoubtAnswer } = aiSlice.actions;
export default aiSlice.reducer;
