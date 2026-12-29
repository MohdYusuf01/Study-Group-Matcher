import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineCalendar, HiOutlinePlus, HiOutlineVideoCamera, HiOutlineClock } from 'react-icons/hi';
import { fetchUpcomingSessions, createSession } from '../../store/slices/sessionSlice';
import { fetchMyGroups } from '../../store/slices/groupSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const CreateSessionModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { myGroups } = useSelector(state => state.group);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    group: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    durationMinutes: 60
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.group) return toast.error('Please select a group');

    const result = await dispatch(createSession(formData));
    if (createSession.fulfilled.match(result)) {
      toast.success('Session scheduled successfully!');
      onClose();
    } else {
      toast.error(result.payload || 'Failed to schedule session');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card w-full max-w-md p-6">
        <h2 className="text-xl font-bold text-white mb-6">Schedule Session</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Title</label>
            <input required type="text" className="input" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. React Review" />
          </div>
          <div>
            <label className="input-label">Group</label>
            <select required className="input" value={formData.group} onChange={e => setFormData({...formData, group: e.target.value})}>
              <option value="">Select a group</option>
              {myGroups.map(g => <option key={g._id} value={g._id}>{g.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Date</label>
              <input required type="date" className="input" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
            </div>
            <div>
              <label className="input-label">Start Time</label>
              <input required type="time" className="input" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-surface-700/50">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" className="btn-primary text-sm">Schedule</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const SessionsPage = () => {
  const dispatch = useDispatch();
  const { upcomingSessions, isLoading } = useSelector(state => state.session);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchUpcomingSessions());
    dispatch(fetchMyGroups());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <HiOutlineCalendar className="w-7 h-7 text-primary-400" />
            Study Sessions
          </h1>
          <p className="text-surface-400 mt-1">Schedule and manage your upcoming study sessions.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary text-sm">
          <HiOutlinePlus className="w-4 h-4" /> Schedule Session
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader size="lg" /></div>
      ) : upcomingSessions.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {upcomingSessions.map(session => (
            <motion.div key={session._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-white">{session.title}</h3>
                <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-md ${
                  session.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                }`}>
                  {session.status}
                </span>
              </div>
              <p className="text-sm text-surface-400 mb-4 flex-1">{session.group?.name || 'Unknown Group'}</p>
              
              <div className="space-y-2 mb-4 text-sm text-surface-300">
                <div className="flex items-center gap-2"><HiOutlineCalendar className="w-4 h-4 text-surface-500" /> {new Date(session.date).toLocaleDateString()}</div>
                <div className="flex items-center gap-2"><HiOutlineClock className="w-4 h-4 text-surface-500" /> {session.startTime} ({session.durationMinutes} min)</div>
              </div>

              <div className="flex gap-2 mt-auto pt-4 border-t border-surface-700/50">
                <Link to={`/study-room/${session.roomId}`} className="flex-1 btn-primary py-2 text-sm text-center">
                  <HiOutlineVideoCamera className="w-4 h-4 inline mr-2" /> Join Room
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-surface-700 rounded-3xl">
          <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
            <HiOutlineCalendar className="w-8 h-8 text-surface-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No Upcoming Sessions</h3>
          <p className="text-surface-400 text-sm max-w-sm mx-auto">You have no scheduled sessions. Create one to get started!</p>
        </div>
      )}

      <CreateSessionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default SessionsPage;
