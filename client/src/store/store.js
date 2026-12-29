import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import profileReducer from './slices/profileSlice';
import groupReducer from './slices/groupSlice';
import chatReducer from './slices/chatSlice';
import sessionReducer from './slices/sessionSlice';
import progressReducer from './slices/progressSlice';
import aiReducer from './slices/aiSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    group: groupReducer,
    chat: chatReducer,
    session: sessionReducer,
    progress: progressReducer,
    ai: aiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: import.meta.env.DEV,
});

export default store;
