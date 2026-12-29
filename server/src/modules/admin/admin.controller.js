import adminService from './admin.service.js';

class AdminController {
  async getDashboardStats(req, res, next) {
    try {
      const stats = await adminService.getDashboardStats();
      res.status(200).json({ success: true, data: { stats } });
    } catch (error) { next(error); }
  }

  async getAllUsers(req, res, next) {
    try {
      const { page, limit } = req.query;
      const result = await adminService.getAllUsers(parseInt(page), parseInt(limit));
      res.status(200).json({ success: true, data: result });
    } catch (error) { next(error); }
  }
}

export default new AdminController();
