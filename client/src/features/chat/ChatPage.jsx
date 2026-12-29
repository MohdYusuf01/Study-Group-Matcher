import { useEffect, useState, useRef, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlinePaperAirplane, HiOutlineDotsVertical, HiOutlineUsers } from 'react-icons/hi';
import { fetchMessages, receiveMessage, setTypingStatus, setActiveChat } from '../../store/slices/chatSlice';
import { fetchGroupById } from '../../store/slices/groupSlice';
import { getSocket } from '../../socket/socket';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const MessageBubble = memo(({ msg, isOwn }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-[75%] ${isOwn ? 'order-2' : 'order-1'}`}>
        <div className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
          {!isOwn && <span className="text-xs font-medium text-surface-400 ml-1">{msg.sender?.name}</span>}
          <span className="text-[10px] text-surface-500">
            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className={`p-3 rounded-2xl ${
          isOwn 
            ? 'bg-primary-600 text-white rounded-br-sm' 
            : 'bg-surface-800 border border-surface-700 text-surface-200 rounded-bl-sm'
        }`}>
          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
        </div>
      </div>
      
      {!isOwn && msg.sender?.avatar && (
        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 order-0 mr-2 mt-auto">
          <img src={msg.sender.avatar} alt="Avatar" className="w-full h-full object-cover" />
        </div>
      )}
    </motion.div>
  );
});

// Add display name for React DevTools
MessageBubble.displayName = 'MessageBubble';

const ChatPage = () => {
  const { id: groupId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, accessToken } = useSelector(state => state.auth);
  const { currentGroup, isLoading: isGroupLoading } = useSelector(state => state.group);
  const { messages, typingUsers, isLoading: isChatLoading } = useSelector(state => state.chat);
  
  const [content, setContent] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const socket = getSocket();

  // Load Group & Messages
  useEffect(() => {
    if (!groupId) return;
    
    dispatch(fetchGroupById(groupId));
    dispatch(setActiveChat({ type: 'group', id: groupId }));
    dispatch(fetchMessages({ type: 'group', id: groupId, page: 1 }));

    // Setup Socket Room
    if (socket && socket.connected) {
      socket.emit('join_group', groupId);
      
      // Listen for messages
      socket.on('new_message', (msg) => {
        dispatch(receiveMessage(msg));
      });
      
      // Listen for typing
      socket.on('user_typing', ({ userId, isTyping }) => {
        dispatch(setTypingStatus({ chatId: groupId, userId, isTyping }));
      });
    }

    return () => {
      if (socket) {
        socket.emit('leave_group', groupId);
        socket.off('new_message');
        socket.off('user_typing');
      }
      dispatch(setActiveChat(null));
    };
  }, [groupId, dispatch, socket]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!content.trim() || !socket) return;

    socket.emit('send_message', {
      groupId,
      content: content.trim(),
      type: 'text'
    });

    setContent('');
    handleTypingStop();
  };

  const handleTypingStart = () => {
    if (!socket) return;
    socket.emit('typing_start', { groupId });
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(handleTypingStop, 3000);
  };

  const handleTypingStop = () => {
    if (!socket) return;
    socket.emit('typing_stop', { groupId });
  };

  if (isGroupLoading) {
    return <div className="flex h-[80vh] items-center justify-center"><Loader size="lg" /></div>;
  }

  if (!currentGroup) {
    return <div className="text-center py-20 text-surface-400">Group not found</div>;
  }

  const isTyping = typingUsers[groupId]?.filter(id => id !== user._id).length > 0;

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-h-[800px] bg-surface-900/50 rounded-3xl border border-surface-800 overflow-hidden shadow-2xl">
      
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 bg-surface-900 border-b border-surface-800 z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-violet-600/20 
                        border border-primary-500/30 flex items-center justify-center text-xl">
            {currentGroup.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{currentGroup.name}</h2>
            <div className="flex items-center gap-2 text-xs text-surface-400">
              <span className="flex items-center gap-1"><HiOutlineUsers className="w-3.5 h-3.5" /> {currentGroup.memberCount} members</span>
              {isTyping && <span className="text-primary-400 animate-pulse font-medium">Someone is typing...</span>}
            </div>
          </div>
        </div>
        <button className="p-2 text-surface-400 hover:text-white rounded-lg hover:bg-surface-800 transition-colors">
          <HiOutlineDotsVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-surface-950/30 backdrop-blur-sm">
        {isChatLoading && messages.length === 0 ? (
          <div className="flex justify-center py-10"><Loader /></div>
        ) : (
          <>
            {messages.map((msg, index) => (
              <MessageBubble 
                key={msg._id || index} 
                msg={msg} 
                isOwn={msg.sender?._id === user._id || msg.sender === user._id} 
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-surface-900 border-t border-surface-800">
        <form onSubmit={handleSend} className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                handleTypingStart();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Message the group..."
              className="input w-full py-3 pl-4 pr-12 resize-none max-h-32 min-h-[48px] rounded-2xl bg-surface-950"
              rows={1}
            />
          </div>
          <button 
            type="submit" 
            disabled={!content.trim()}
            className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center 
                     disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-500 transition-colors shrink-0"
          >
            <HiOutlinePaperAirplane className="w-5 h-5 translate-x-px -translate-y-px" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
