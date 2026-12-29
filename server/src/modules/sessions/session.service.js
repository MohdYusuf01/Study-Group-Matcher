import Session from '../../models/Session.js';
import Group from '../../models/Group.js';

class SessionService {
  /**
   * Create a new study session
   */
  async create(hostId, data) {
    const group = await Group.findById(data.group);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    // Verify host is in the group
    if (!group.members.some((m) => m.equals(hostId))) {
      const error = new Error('You must be a member of the group to schedule a session');
      error.statusCode = 403;
      throw error;
    }

    const session = await Session.create({
      ...data,
      host: hostId,
      participants: [hostId], // Host auto-joins
    });

    return session.populate([
      { path: 'host', select: 'name email avatar' },
      { path: 'group', select: 'name subject' },
    ]);
  }

  /**
   * Get all upcoming sessions for a user (across their groups)
   */
  async getMyUpcomingSessions(userId) {
    // 1. Find all groups the user belongs to
    const userGroups = await Group.find({ members: userId }).select('_id');
    const groupIds = userGroups.map((g) => g._id);

    // 2. Find sessions for these groups
    const now = new Date();
    // Normalize to start of day for comparison
    now.setHours(0, 0, 0, 0);

    const sessions = await Session.find({
      group: { $in: groupIds },
      date: { $gte: now },
      status: { $in: ['scheduled', 'active'] },
    })
      .populate('host', 'name email avatar')
      .populate('group', 'name subject')
      .populate('participants', 'name avatar')
      .sort({ date: 1, startTime: 1 });

    return sessions;
  }

  /**
   * Get sessions for a specific group
   */
  async getGroupSessions(groupId) {
    const sessions = await Session.find({ group: groupId })
      .populate('host', 'name email avatar')
      .populate('participants', 'name avatar')
      .sort({ date: -1, startTime: -1 });

    return sessions;
  }

  /**
   * RSVP / Join a scheduled session
   */
  async joinSession(sessionId, userId) {
    const session = await Session.findById(sessionId);
    if (!session) {
      const error = new Error('Session not found');
      error.statusCode = 404;
      throw error;
    }

    if (session.participants.some((p) => p.equals(userId))) {
      const error = new Error('Already joined this session');
      error.statusCode = 400;
      throw error;
    }

    session.participants.push(userId);
    await session.save();

    return session.populate([
      { path: 'host', select: 'name email avatar' },
      { path: 'group', select: 'name subject' },
      { path: 'participants', select: 'name avatar' },
    ]);
  }

  /**
   * Update session status (e.g., start or end session)
   */
  async updateStatus(sessionId, userId, status) {
    const session = await Session.findById(sessionId);
    if (!session) {
      const error = new Error('Session not found');
      error.statusCode = 404;
      throw error;
    }

    if (!session.host.equals(userId)) {
      const error = new Error('Only the host can update the session status');
      error.statusCode = 403;
      throw error;
    }

    session.status = status;
    await session.save();
    return session;
  }
}

export default new SessionService();
