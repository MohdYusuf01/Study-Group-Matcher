import { useState, useEffect, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineUsers, HiOutlineSearch, HiOutlinePlus, HiOutlineLockClosed, HiOutlineUserGroup } from 'react-icons/hi';
import { fetchGroups, fetchMyGroups, joinGroup, createGroup } from '../../store/slices/groupSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const GroupCard = memo(({ group, isMember, onJoin }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-5 group-hover:border-primary-500/30 transition-colors flex flex-col"
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-violet-600/20 
                      border border-primary-500/20 flex items-center justify-center text-xl shadow-lg">
          {group.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {group.name}
            {group.isPrivate && <HiOutlineLockClosed className="w-3.5 h-3.5 text-surface-400" />}
          </h3>
          <p className="text-xs text-surface-400">{group.subject}</p>
        </div>
      </div>
    </div>
    
    <p className="text-sm text-surface-300 mb-4 flex-1 line-clamp-2">
      {group.description || 'No description provided.'}
    </p>
    
    <div className="flex items-center justify-between mt-auto pt-4 border-t border-surface-700/50">
      <div className="flex items-center gap-1.5 text-xs text-surface-400">
        <HiOutlineUsers className="w-4 h-4" />
        {group.memberCount} / {group.maxMembers} members
      </div>
      
      {isMember ? (
        <Link to={`/groups/${group._id}`} className="btn-secondary py-1.5 px-3 text-xs">
          Open Group
        </Link>
      ) : (
        <button 
          onClick={() => onJoin(group._id)}
          className="btn-primary py-1.5 px-3 text-xs"
          disabled={group.memberCount >= group.maxMembers}
        >
          {group.memberCount >= group.maxMembers ? 'Full' : 'Join'}
        </button>
      )}
    </div>
  </motion.div>
));

GroupCard.displayName = 'GroupCard';

const CreateGroupModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ name: '', subject: '', description: '', maxMembers: 10, isPrivate: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await dispatch(createGroup(formData));
    if (createGroup.fulfilled.match(result)) {
      toast.success('Group created successfully!');
      onClose();
    } else {
      toast.error('Failed to create group');
    }
    setIsSubmitting(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-6"
      >
        <h2 className="text-xl font-bold text-white mb-6">Create Study Group</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Group Name</label>
            <input required type="text" className="input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. React Ninjas" />
          </div>
          <div>
            <label className="input-label">Subject</label>
            <input required type="text" className="input" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} placeholder="e.g. Web Development" />
          </div>
          <div>
            <label className="input-label">Description (Optional)</label>
            <textarea className="input min-h-[80px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="What's the goal of this group?" />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="input-label">Max Members</label>
              <input type="number" min="2" max="50" className="input" value={formData.maxMembers} onChange={e => setFormData({...formData, maxMembers: parseInt(e.target.value)})} />
            </div>
            <div className="flex-1 flex items-center gap-2 mt-6">
              <input type="checkbox" id="isPrivate" className="w-4 h-4 rounded border-surface-600 text-primary-500 bg-surface-800" checked={formData.isPrivate} onChange={e => setFormData({...formData, isPrivate: e.target.checked})} />
              <label htmlFor="isPrivate" className="text-sm text-surface-300 cursor-pointer">Private Group</label>
            </div>
          </div>
          
          <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-surface-700/50">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary text-sm">
              {isSubmitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const GroupsPage = () => {
  const dispatch = useDispatch();
  const { groups, myGroups, isLoading, isMyGroupsLoading } = useSelector(state => state.group);
  const { user } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('my-groups'); // my-groups, explore
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (activeTab === 'my-groups') {
      dispatch(fetchMyGroups());
    } else {
      dispatch(fetchGroups({ search: searchQuery }));
    }
  }, [dispatch, activeTab, searchQuery]);

  const handleJoinGroup = async (groupId) => {
    const result = await dispatch(joinGroup(groupId));
    if (joinGroup.fulfilled.match(result)) {
      toast.success('Successfully joined the group!');
      setActiveTab('my-groups');
    } else {
      toast.error(result.payload || 'Failed to join group');
    }
  };

  const displayedGroups = activeTab === 'my-groups' ? myGroups : groups;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <HiOutlineUserGroup className="w-7 h-7 text-primary-400" />
            Study Groups
          </h1>
          <p className="text-surface-400 mt-1">Collaborate, chat, and learn together.</p>
        </div>
        <button onClick={() => setIsCreateModalOpen(true)} className="btn-primary text-sm shadow-lg shadow-primary-500/20">
          <HiOutlinePlus className="w-4 h-4" /> Create Group
        </button>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-surface-900/50 p-2 rounded-2xl border border-surface-800">
        <div className="flex w-full sm:w-auto bg-surface-800/80 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('my-groups')}
            className={`flex-1 sm:w-32 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'my-groups' ? 'bg-surface-700 text-white shadow-sm' : 'text-surface-400 hover:text-white hover:bg-surface-700/50'}`}
          >
            My Groups
          </button>
          <button 
            onClick={() => setActiveTab('explore')}
            className={`flex-1 sm:w-32 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'explore' ? 'bg-surface-700 text-white shadow-sm' : 'text-surface-400 hover:text-white hover:bg-surface-700/50'}`}
          >
            Explore
          </button>
        </div>
        
        {activeTab === 'explore' && (
          <div className="relative w-full sm:w-72">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
            <input 
              type="text" 
              placeholder="Search groups..." 
              className="input pl-10 py-2 h-10 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Group Grid */}
      {isLoading || isMyGroupsLoading ? (
        <div className="flex justify-center py-20"><Loader size="lg" /></div>
      ) : displayedGroups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {displayedGroups.map(group => (
              <GroupCard 
                key={group._id} 
                group={group} 
                isMember={group.members.some(m => typeof m === 'object' ? m._id === user?._id : m === user?._id) || activeTab === 'my-groups'}
                onJoin={handleJoinGroup}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-surface-700 rounded-3xl">
          <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
            <HiOutlineUserGroup className="w-8 h-8 text-surface-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No Groups Found</h3>
          <p className="text-surface-400 text-sm max-w-sm mx-auto">
            {activeTab === 'my-groups' 
              ? "You haven't joined any groups yet. Explore available groups or create your own."
              : "No groups match your search criteria. Try a different search term or create a new group."}
          </p>
        </div>
      )}

      <CreateGroupModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </div>
  );
};

export default GroupsPage;
