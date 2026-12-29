import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import messageService from '../modules/messages/message.service.js';

// Map to track online users: userId -> socketId
const onlineUsers = new Map();

export const setupSocketHandlers = (io) => {
  // Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name _id isOnline');
      
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {


    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);

    // Update user status to online
    await User.findByIdAndUpdate(userId, { isOnline: true });
    
    // Broadcast user online status
    socket.broadcast.emit('user_status', { userId, isOnline: true });

    // ─── Room Management ──────────────────────────────────────
    
    socket.on('join_group', (groupId) => {
      socket.join(`group_${groupId}`);

    });

    socket.on('leave_group', (groupId) => {
      socket.leave(`group_${groupId}`);
    });

    // ─── Messaging ───────────────────────────────────────────

    socket.on('send_message', async (data) => {
      try {
        const { groupId, receiverId, content, type } = data;
        
        // Save message to DB
        const message = await messageService.createMessage({
          sender: userId,
          group: groupId,
          receiver: receiverId,
          content,
          type
        });

        // Broadcast to group or specific user
        if (groupId) {
          io.to(`group_${groupId}`).emit('new_message', message);
        } else if (receiverId) {
          // Send to receiver
          const receiverSocketId = onlineUsers.get(receiverId.toString());
          if (receiverSocketId) {
            io.to(receiverSocketId).emit('new_message', message);
          }
          // Also send back to sender
          socket.emit('new_message', message);
        }
      } catch (error) {
        console.error('Socket send_message error:', error);
        socket.emit('message_error', { error: 'Failed to send message' });
      }
    });

    // ─── Typing Indicators ───────────────────────────────────

    socket.on('typing_start', ({ groupId, receiverId }) => {
      if (groupId) {
        socket.to(`group_${groupId}`).emit('user_typing', { userId, groupId, isTyping: true });
      } else if (receiverId) {
        const receiverSocketId = onlineUsers.get(receiverId.toString());
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('user_typing', { userId, isTyping: true });
        }
      }
    });

    socket.on('typing_stop', ({ groupId, receiverId }) => {
      if (groupId) {
        socket.to(`group_${groupId}`).emit('user_typing', { userId, groupId, isTyping: false });
      } else if (receiverId) {
        const receiverSocketId = onlineUsers.get(receiverId.toString());
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('user_typing', { userId, isTyping: false });
        }
      }
    });

    // ─── WebRTC Virtual Room Signaling ───────────────────────

    socket.on('join_study_room', ({ roomId, user }) => {
      socket.join(roomId);
      socket.currentRoom = roomId;

      
      // Tell others in room that a new user joined
      socket.to(roomId).emit('user_joined_room', { 
        userId: user._id, 
        socketId: socket.id,
        user 
      });
    });

    socket.on('leave_study_room', ({ roomId }) => {
      socket.leave(roomId);
      socket.currentRoom = null;
      socket.to(roomId).emit('user_left_room', { userId, socketId: socket.id });
    });

    socket.on('webrtc_offer', ({ targetSocketId, offer, user }) => {
      io.to(targetSocketId).emit('webrtc_offer', {
        offer,
        fromSocketId: socket.id,
        user
      });
    });

    socket.on('webrtc_answer', ({ targetSocketId, answer }) => {
      io.to(targetSocketId).emit('webrtc_answer', {
        answer,
        fromSocketId: socket.id
      });
    });

    socket.on('webrtc_ice_candidate', ({ targetSocketId, candidate }) => {
      io.to(targetSocketId).emit('webrtc_ice_candidate', {
        candidate,
        fromSocketId: socket.id
      });
    });

    // ─── Disconnect ──────────────────────────────────────────
    
    socket.on('disconnect', async () => {

      onlineUsers.delete(userId);
      
      // Clean up from study rooms (if any)
      if (socket.currentRoom) {
        socket.to(socket.currentRoom).emit('user_left_room', { userId, socketId: socket.id });
      }

      // Only mark offline if they don't have another socket connection
      if (!Array.from(onlineUsers.values()).includes(userId)) {
        await User.findByIdAndUpdate(userId, { isOnline: false, lastActive: new Date() });
        io.emit('user_status', { userId, isOnline: false });
      }
    });
  });
};
