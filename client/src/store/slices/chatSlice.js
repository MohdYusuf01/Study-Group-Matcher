import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ type, id, page = 1 }, { rejectWithValue }) => {
    try {
      // type is either 'group' or 'dm'
      const response = await api.get(`/messages/${type}/${id}?page=${page}&limit=50`);
      return {
        chatId: id,
        messages: response.data.data.messages,
        pagination: response.data.data.pagination,
        isLoadMore: page > 1
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'chat/markAsRead',
  async (messageIds, { rejectWithValue }) => {
    try {
      await api.post('/messages/read', { messageIds });
      return messageIds;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark messages as read');
    }
  }
);

const initialState = {
  activeChat: null, // { type: 'group' | 'dm', id: string, name: string, members: [] }
  messages: [],
  typingUsers: {}, // { chatId: [userIds] }
  isLoading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveChat(state, action) {
      state.activeChat = action.payload;
      // Clear messages when switching chats
      if (state.activeChat?.id !== action.payload?.id) {
        state.messages = [];
      }
    },
    receiveMessage(state, action) {
      const msg = action.payload;
      // Only append if it belongs to the active chat
      const isForActiveChat = 
        (state.activeChat?.type === 'group' && msg.group === state.activeChat.id) ||
        (state.activeChat?.type === 'dm' && (msg.sender?._id === state.activeChat.id || msg.receiver === state.activeChat.id));
        
      if (isForActiveChat) {
        state.messages.push(msg);
      }
    },
    setTypingStatus(state, action) {
      const { chatId, userId, isTyping } = action.payload;
      if (!state.typingUsers[chatId]) {
        state.typingUsers[chatId] = [];
      }
      
      if (isTyping && !state.typingUsers[chatId].includes(userId)) {
        state.typingUsers[chatId].push(userId);
      } else if (!isTyping) {
        state.typingUsers[chatId] = state.typingUsers[chatId].filter(id => id !== userId);
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.activeChat?.id === action.payload.chatId) {
          if (action.payload.isLoadMore) {
            state.messages = [...action.payload.messages, ...state.messages];
          } else {
            state.messages = action.payload.messages;
          }
        }
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setActiveChat, receiveMessage, setTypingStatus } = chatSlice.actions;
export default chatSlice.reducer;
