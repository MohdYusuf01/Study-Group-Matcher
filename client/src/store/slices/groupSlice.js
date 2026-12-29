import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchGroups = createAsyncThunk(
  'group/fetchGroups',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => v && params.append(k, v));
      const response = await api.get(`/groups?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch groups');
    }
  }
);

export const fetchMyGroups = createAsyncThunk(
  'group/fetchMyGroups',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/groups/my');
      return response.data.data.groups;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch your groups');
    }
  }
);

export const fetchGroupById = createAsyncThunk(
  'group/fetchGroupById',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/groups/${groupId}`);
      return response.data.data.group;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch group');
    }
  }
);

export const createGroup = createAsyncThunk(
  'group/createGroup',
  async (groupData, { rejectWithValue }) => {
    try {
      const response = await api.post('/groups', groupData);
      return response.data.data.group;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create group');
    }
  }
);

export const joinGroup = createAsyncThunk(
  'group/joinGroup',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/groups/${groupId}/join`);
      return response.data.data.group;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to join group');
    }
  }
);

const initialState = {
  groups: [],
  myGroups: [],
  currentGroup: null,
  pagination: null,
  isLoading: false,
  isMyGroupsLoading: false,
  error: null,
};

const groupSlice = createSlice({
  name: 'group',
  initialState,
  reducers: {
    clearGroupError(state) {
      state.error = null;
    },
    setCurrentGroup(state, action) {
      state.currentGroup = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Groups
      .addCase(fetchGroups.pending, (state) => { state.isLoading = true; })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.isLoading = false;
        state.groups = action.payload.groups;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch My Groups
      .addCase(fetchMyGroups.pending, (state) => { state.isMyGroupsLoading = true; })
      .addCase(fetchMyGroups.fulfilled, (state, action) => {
        state.isMyGroupsLoading = false;
        state.myGroups = action.payload;
      })
      .addCase(fetchMyGroups.rejected, (state, action) => {
        state.isMyGroupsLoading = false;
        state.error = action.payload;
      })

      // Fetch Group By Id
      .addCase(fetchGroupById.pending, (state) => { state.isLoading = true; })
      .addCase(fetchGroupById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentGroup = action.payload;
      })
      .addCase(fetchGroupById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create Group
      .addCase(createGroup.pending, (state) => { state.isLoading = true; })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myGroups.unshift(action.payload);
      })
      .addCase(createGroup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Join Group
      .addCase(joinGroup.fulfilled, (state, action) => {
        state.myGroups.push(action.payload);
        if (state.currentGroup?._id === action.payload._id) {
          state.currentGroup = action.payload;
        }
      });
  },
});

export const { clearGroupError, setCurrentGroup } = groupSlice.actions;
export default groupSlice.reducer;
