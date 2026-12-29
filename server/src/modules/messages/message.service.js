import Message from '../../models/Message.js';
import Group from '../../models/Group.js';

class MessageService {
  /**
   * Get group messages (paginated, newest first)
   */
  async getGroupMessages(groupId, { page = 1, limit = 50 } = {}) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      Message.find({ group: groupId })
        .populate('sender', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ group: groupId }),
    ]);

    return {
      messages: messages.reverse(), // Return in chronological order
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get DM messages between two users
   */
  async getDMMessages(userA, userB, { page = 1, limit = 50 } = {}) {
    const skip = (page - 1) * limit;

    const filter = {
      group: null,
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA },
      ],
    };

    const [messages, total] = await Promise.all([
      Message.find(filter)
        .populate('sender', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments(filter),
    ]);

    return {
      messages: messages.reverse(),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  /**
   * Create a message (called from socket handler)
   */
  async createMessage({ sender, group, receiver, content, type = 'text' }) {
    const message = await Message.create({
      sender,
      group: group || null,
      receiver: receiver || null,
      content,
      type,
      readBy: [sender],
    });

    // Update group last activity
    if (group) {
      await Group.findByIdAndUpdate(group, { lastActivity: new Date() });
    }

    return message.populate('sender', 'name email avatar');
  }

  /**
   * Mark messages as read
   */
  async markAsRead(messageIds, userId) {
    await Message.updateMany(
      { _id: { $in: messageIds }, readBy: { $ne: userId } },
      { $push: { readBy: userId } }
    );
  }
}

export default new MessageService();
