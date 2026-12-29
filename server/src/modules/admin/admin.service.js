import User from '../../models/User.js';
import Group from '../../models/Group.js';
import Session from '../../models/Session.js';

class AdminService {
  async getDashboardStats() {
    const [totalUsers, onlineUsers, totalGroups, totalSessions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isOnline: true }),
      Group.countDocuments(),
      Session.countDocuments(),
    ]);

    return {
      totalUsers,
      onlineUsers,
      totalGroups,
      totalSessions,
    };
  }

  async getAllUsers(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      User.find()
        .select('-password -__v -verificationToken -resetPasswordToken')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments()
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

export default new AdminService();
