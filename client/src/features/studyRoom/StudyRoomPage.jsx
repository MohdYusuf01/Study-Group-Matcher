import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  HiOutlineMicrophone, 
  HiOutlineVideoCamera, 
  HiOutlinePhoneMissedCall, 
  HiOutlineUsers 
} from 'react-icons/hi';
import { getSocket } from '../../socket/socket';
import { logStudySession } from '../../store/slices/progressSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const StudyRoomPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  
  const [stream, setStream] = useState(null);
  const [peers, setPeers] = useState({});
  const [audioMuted, setAudioMuted] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  
  const localVideoRef = useRef();
  const peersRef = useRef({});
  const joinTimeRef = useRef(Date.now());
  const socket = getSocket();
  const dispatch = useDispatch();

  useEffect(() => {
    // 1. Get local media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(currentStream => {
        setStream(currentStream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = currentStream;
        }

        // 2. Join socket room
        if (socket) {
          socket.emit('join_study_room', { roomId, user });

          // Handle new user joining -> create offer
          socket.on('user_joined_room', async ({ userId, socketId }) => {
            const peer = createPeer(socketId, currentStream);
            peersRef.current[socketId] = peer;
            setPeers(prev => ({ ...prev, [socketId]: peer }));
          });

          // Handle incoming offer -> create answer
          socket.on('webrtc_offer', async ({ offer, fromSocketId }) => {
            const peer = addPeer(offer, fromSocketId, currentStream);
            peersRef.current[fromSocketId] = peer;
            setPeers(prev => ({ ...prev, [fromSocketId]: peer }));
          });

          // Handle incoming answer
          socket.on('webrtc_answer', ({ answer, fromSocketId }) => {
            const peer = peersRef.current[fromSocketId];
            if (peer) {
              peer.setRemoteDescription(new RTCSessionDescription(answer));
            }
          });

          // Handle ICE candidates
          socket.on('webrtc_ice_candidate', ({ candidate, fromSocketId }) => {
            const peer = peersRef.current[fromSocketId];
            if (peer) {
              peer.addIceCandidate(new RTCIceCandidate(candidate));
            }
          });

          // Handle user left
          socket.on('user_left_room', ({ socketId }) => {
            if (peersRef.current[socketId]) {
              peersRef.current[socketId].close();
              delete peersRef.current[socketId];
              setPeers(prev => {
                const newPeers = { ...prev };
                delete newPeers[socketId];
                return newPeers;
              });
            }
          });
        }
      })
      .catch(err => {
        console.error('Failed to get local stream', err);
        toast.error('Failed to access camera/microphone');
      });

    return () => {
      // Log session duration
      const durationMinutes = Math.floor((Date.now() - joinTimeRef.current) / 60000);
      if (durationMinutes > 0) {
        dispatch(logStudySession(durationMinutes));
      }

      // Cleanup
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (socket) {
        socket.emit('leave_study_room', { roomId });
        socket.off('user_joined_room');
        socket.off('webrtc_offer');
        socket.off('webrtc_answer');
        socket.off('webrtc_ice_candidate');
        socket.off('user_left_room');
      }
      Object.values(peersRef.current).forEach(peer => peer.close());
    };
  }, [roomId, socket]); // eslint-disable-line react-hooks/exhaustive-deps

  // Simple WebRTC Peer abstractions
  const createPeer = (targetSocketId, stream) => {
    const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    
    stream.getTracks().forEach(track => peer.addTrack(track, stream));

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('webrtc_ice_candidate', { targetSocketId, candidate: event.candidate });
      }
    };

    peer.ontrack = (event) => {
      // Create a new video element for the remote stream
      const videoId = `video-${targetSocketId}`;
      let videoEl = document.getElementById(videoId);
      if (!videoEl) {
        videoEl = document.createElement('video');
        videoEl.id = videoId;
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.className = 'w-full h-full object-cover rounded-2xl';
        document.getElementById(`peer-container-${targetSocketId}`)?.appendChild(videoEl);
      }
      videoEl.srcObject = event.streams[0];
    };

    peer.createOffer().then(offer => {
      peer.setLocalDescription(offer);
      socket.emit('webrtc_offer', { targetSocketId, offer, user });
    });

    return peer;
  };

  const addPeer = (incomingOffer, fromSocketId, stream) => {
    const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    
    stream.getTracks().forEach(track => peer.addTrack(track, stream));

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('webrtc_ice_candidate', { targetSocketId: fromSocketId, candidate: event.candidate });
      }
    };

    peer.ontrack = (event) => {
      const videoId = `video-${fromSocketId}`;
      let videoEl = document.getElementById(videoId);
      if (!videoEl) {
        videoEl = document.createElement('video');
        videoEl.id = videoId;
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.className = 'w-full h-full object-cover rounded-2xl';
        document.getElementById(`peer-container-${fromSocketId}`)?.appendChild(videoEl);
      }
      videoEl.srcObject = event.streams[0];
    };

    peer.setRemoteDescription(new RTCSessionDescription(incomingOffer))
      .then(() => peer.createAnswer())
      .then(answer => {
        peer.setLocalDescription(answer);
        socket.emit('webrtc_answer', { targetSocketId: fromSocketId, answer });
      });

    return peer;
  };

  const toggleAudio = () => {
    if (stream) {
      stream.getAudioTracks()[0].enabled = audioMuted;
      setAudioMuted(!audioMuted);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks()[0].enabled = videoMuted;
      setVideoMuted(!videoMuted);
    }
  };

  const leaveRoom = () => {
    navigate('/sessions');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] bg-surface-950 rounded-3xl border border-surface-800 overflow-hidden relative shadow-2xl">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10 flex justify-between items-center bg-gradient-to-b from-surface-950/80 to-transparent">
        <div className="flex items-center gap-2 bg-surface-800/80 backdrop-blur px-4 py-2 rounded-xl">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-medium text-white">Virtual Study Room: {roomId}</span>
        </div>
        <div className="flex items-center gap-2 bg-surface-800/80 backdrop-blur px-3 py-1.5 rounded-xl text-surface-300 text-sm">
          <HiOutlineUsers className="w-4 h-4" />
          {Object.keys(peers).length + 1}
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 pt-16 grid gap-4 place-items-center" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(300px, 1fr))` }}>
        
        {/* Local Video */}
        <div className="relative w-full h-full max-h-[400px] bg-surface-900 rounded-2xl overflow-hidden border border-surface-800 shadow-xl group">
          <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <div className="absolute bottom-4 left-4 bg-surface-900/80 backdrop-blur px-3 py-1 rounded-lg text-sm text-white font-medium">
            You {audioMuted ? '(Muted)' : ''}
          </div>
        </div>

        {/* Remote Videos */}
        {Object.keys(peers).map(socketId => (
          <div key={socketId} id={`peer-container-${socketId}`} className="relative w-full h-full max-h-[400px] bg-surface-900 rounded-2xl overflow-hidden border border-surface-800 shadow-xl">
            <div className="absolute inset-0 flex items-center justify-center text-surface-500 z-0">
              <Loader />
            </div>
            {/* The actual <video> tag is appended here via ontrack */}
            <div className="absolute bottom-4 left-4 bg-surface-900/80 backdrop-blur px-3 py-1 rounded-lg text-sm text-white font-medium z-10">
              Peer
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-surface-800/90 backdrop-blur-md px-6 py-4 rounded-2xl border border-surface-700 shadow-2xl">
        <button 
          onClick={toggleAudio}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${audioMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-surface-700 text-white hover:bg-surface-600'}`}
        >
          <HiOutlineMicrophone className="w-6 h-6" />
        </button>
        <button 
          onClick={toggleVideo}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${videoMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-surface-700 text-white hover:bg-surface-600'}`}
        >
          <HiOutlineVideoCamera className="w-6 h-6" />
        </button>
        <div className="w-px h-8 bg-surface-700 mx-2" />
        <button 
          onClick={leaveRoom}
          className="w-16 h-12 rounded-xl bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-lg shadow-red-500/20"
        >
          <HiOutlinePhoneMissedCall className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default StudyRoomPage;
