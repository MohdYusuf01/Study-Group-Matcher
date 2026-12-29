import Group from '../../models/Group.js';

class GroupService {
  /**
   * Create a new group
   */
  async create(adminId, data) {
    const group = await Group.create({
      ...data,
      admin: adminId,
      members: [adminId],
    });

    return group.populate([
      { path: 'admin', select: 'name email avatar' },
      { path: 'members', select: 'name email avatar isOnline' },
    ]);
  }

  /**
   * Get all groups with optional filters
   */
  async getAll({ page = 1, limit = 20, subject, search, userId }) {
    const filter = {};

    if (subject) {
      filter.subject = { $regex: subject, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const skip = (page - 1) * limit;

    const [groups, total] = await Promise.all([
      Group.find(filter)
        .populate('admin', 'name email avatar')
        .populate('members', 'name email avatar isOnline')
        .sort({ lastActivity: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Group.countDocuments(filter),
    ]);

    return {
      groups,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get groups the user belongs to
   */
  async getMyGroups(userId) {
    const groups = await Group.find({ members: userId })
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar isOnline')
      .sort({ lastActivity: -1 })
      .lean();

    return groups;
  }

  /**
   * Get single group by ID
   */
  async getById(groupId) {
    const group = await Group.findById(groupId)
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar isOnline');

    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    return group;
  }

  /**
   * Update group (admin only)
   */
  async update(groupId, userId, data) {
    const group = await Group.findById(groupId);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    if (!group.admin.equals(userId)) {
      const error = new Error('Only the group admin can update settings');
      error.statusCode = 403;
      throw error;
    }

    Object.assign(group, data);
    await group.save();

    return group.populate([
      { path: 'admin', select: 'name email avatar' },
      { path: 'members', select: 'name email avatar isOnline' },
    ]);
  }

  /**
   * Join a group
   */
  async join(groupId, userId) {
    const group = await Group.findById(groupId);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    if (group.members.some((m) => m.equals(userId))) {
      const error = new Error('You are already a member of this group');
      error.statusCode = 400;
      throw error;
    }

    if (group.members.length >= group.maxMembers) {
      const error = new Error('This group is full');
      error.statusCode = 400;
      throw error;
    }

    group.members.push(userId);
    group.lastActivity = new Date();
    await group.save();

    return group.populate([
      { path: 'admin', select: 'name email avatar' },
      { path: 'members', select: 'name email avatar isOnline' },
    ]);
  }

  /**
   * Leave a group
   */
  async leave(groupId, userId) {
    const group = await Group.findById(groupId);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    if (group.admin.equals(userId)) {
      // Transfer admin to next member or delete group
      const otherMembers = group.members.filter((m) => !m.equals(userId));
      if (otherMembers.length === 0) {
        await Group.findByIdAndDelete(groupId);
        return { deleted: true };
      }
      group.admin = otherMembers[0];
    }

    group.members = group.members.filter((m) => !m.equals(userId));
    await group.save();

    return group;
  }

  /**
   * Remove a member (admin only)
   */
  async removeMember(groupId, adminId, memberId) {
    const group = await Group.findById(groupId);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    if (!group.admin.equals(adminId)) {
      const error = new Error('Only the group admin can remove members');
      error.statusCode = 403;
      throw error;
    }

    if (group.admin.equals(memberId)) {
      const error = new Error('Cannot remove the group admin');
      error.statusCode = 400;
      throw error;
    }

    group.members = group.members.filter((m) => !m.equals(memberId));
    await group.save();

    return group.populate([
      { path: 'admin', select: 'name email avatar' },
      { path: 'members', select: 'name email avatar isOnline' },
    ]);
  }

  /**
   * Delete group (admin only)
   */
  async delete(groupId, userId) {
    const group = await Group.findById(groupId);
    if (!group) {
      const error = new Error('Group not found');
      error.statusCode = 404;
      throw error;
    }

    if (!group.admin.equals(userId)) {
      const error = new Error('Only the group admin can delete the group');
      error.statusCode = 403;
      throw error;
    }

    await Group.findByIdAndDelete(groupId);
    return { deleted: true };
  }
}

export default new GroupService();
