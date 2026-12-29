import sessionService from './session.service.js';

class SessionController {
  async create(req, res, next) {
    try {
      const session = await sessionService.create(req.user._id, req.body);
      res.status(201).json({ success: true, message: 'Session scheduled', data: { session } });
    } catch (error) { next(error); }
  }

  async getMyUpcoming(req, res, next) {
    try {
      const sessions = await sessionService.getMyUpcomingSessions(req.user._id);
      res.status(200).json({ success: true, data: { sessions } });
    } catch (error) { next(error); }
  }

  async getGroupSessions(req, res, next) {
    try {
      const sessions = await sessionService.getGroupSessions(req.params.groupId);
      res.status(200).json({ success: true, data: { sessions } });
    } catch (error) { next(error); }
  }

  async join(req, res, next) {
    try {
      const session = await sessionService.joinSession(req.params.id, req.user._id);
      res.status(200).json({ success: true, message: 'Joined session', data: { session } });
    } catch (error) { next(error); }
  }

  async updateStatus(req, res, next) {
    try {
      const session = await sessionService.updateStatus(req.params.id, req.user._id, req.body.status);
      res.status(200).json({ success: true, message: `Session ${req.body.status}`, data: { session } });
    } catch (error) { next(error); }
  }
}

export default new SessionController();
