import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { HiOutlineUsers, HiOutlineUserGroup, HiOutlineCalendar, HiOutlineLightningBolt } from 'react-icons/hi';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const AdminDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users?limit=20')
        ]);
        setStats(statsRes.data.data.stats);
        setUsers(usersRes.data.data.users);
      } catch (error) {
        console.error('Failed to load admin data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user]);

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (isLoading || !stats) {
    return <div className="flex h-[80vh] items-center justify-center"><Loader size="lg" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-surface-400 mt-1">Platform overview and user management.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary-500/20 text-primary-400"><HiOutlineUsers className="w-5 h-5" /></div>
            <span className="text-sm text-surface-400 font-medium">Total Users</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400"><HiOutlineLightningBolt className="w-5 h-5" /></div>
            <span className="text-sm text-surface-400 font-medium">Online Now</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.onlineUsers}</div>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-violet-500/20 text-violet-400"><HiOutlineUserGroup className="w-5 h-5" /></div>
            <span className="text-sm text-surface-400 font-medium">Study Groups</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalGroups}</div>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400"><HiOutlineCalendar className="w-5 h-5" /></div>
            <span className="text-sm text-surface-400 font-medium">Total Sessions</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalSessions}</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-card p-0 overflow-hidden">
        <div className="p-5 border-b border-surface-800 bg-surface-900/50">
          <h3 className="text-lg font-bold text-white">Recent Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-surface-300">
            <thead className="bg-surface-800/30 text-xs uppercase text-surface-400">
              <tr>
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/50">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-surface-800/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-700 overflow-hidden shrink-0">
                        {u.avatar ? <img src={u.avatar} alt="Avatar" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold">{u.name.charAt(0)}</div>}
                      </div>
                      <span className="font-medium text-white">{u.name}</span>
                    </div> 
                  </td>
                  <td className="px-6 py-4">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold ${u.role === 'admin' ? 'bg-fuchsia-500/20 text-fuchsia-400' : 'bg-surface-800 text-surface-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${u.isOnline ? 'bg-emerald-500' : 'bg-surface-600'}`} />
                      {u.isOnline ? 'Online' : 'Offline'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-surface-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
