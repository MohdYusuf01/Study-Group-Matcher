import groupService from './group.service.js';

class GroupController {
  async create(req, res, next) {
    try {
      const group = await groupService.create(req.user._id, req.body);
      res.status(201).json({ success: true, message: 'Group created', data: { group } });
    } catch (error) { next(error); }
  }

  async getAll(req, res, next) {
    try {
      const { page, limit, subject, search } = req.query;
      const result = await groupService.getAll({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        subject, search, userId: req.user._id,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) { next(error); }
  }

  async getMyGroups(req, res, next) {
    try {
      const groups = await groupService.getMyGroups(req.user._id);
      res.status(200).json({ success: true, data: { groups } });
    } catch (error) { next(error); }
  }

  async getById(req, res, next) {
    try {
      const group = await groupService.getById(req.params.id);
      res.status(200).json({ success: true, data: { group } });
    } catch (error) { next(error); }
  }

  async update(req, res, next) {
    try {
      const group = await groupService.update(req.params.id, req.user._id, req.body);
      res.status(200).json({ success: true, message: 'Group updated', data: { group } });
    } catch (error) { next(error); }
  }

  async join(req, res, next) {
    try {
      const group = await groupService.join(req.params.id, req.user._id);
      res.status(200).json({ success: true, message: 'Joined group', data: { group } });
    } catch (error) { next(error); }
  }

  async leave(req, res, next) {
    try {
      const result = await groupService.leave(req.params.id, req.user._id);
      res.status(200).json({ success: true, message: 'Left group', data: result });
    } catch (error) { next(error); }
  }

  async removeMember(req, res, next) {
    try {
      const group = await groupService.removeMember(req.params.id, req.user._id, req.params.memberId);
      res.status(200).json({ success: true, message: 'Member removed', data: { group } });
    } catch (error) { next(error); }
  }

  async delete(req, res, next) {
    try {
      await groupService.delete(req.params.id, req.user._id);
      res.status(200).json({ success: true, message: 'Group deleted' });
    } catch (error) { next(error); }
  }
}

export default new GroupController();
