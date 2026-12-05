import { combineReducers } from 'redux';
import { authReducer } from './auth/authReducer';
import { conversationReducer } from './conversation/conversationReducer';
import { messageReducer } from './message/messageReducer';
import { presenceReducer } from './presence/presenceReducer';
import { roomReducer } from './room/roomReducer';
import { notificationReducer } from './notification/notificationReducer';

export const rootReducer = combineReducers({
  auth: authReducer,
  conversation: conversationReducer,
  message: messageReducer,
  room: roomReducer,
  presence: presenceReducer,
  notification: notificationReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
