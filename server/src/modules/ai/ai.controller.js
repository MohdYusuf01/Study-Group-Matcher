import aiService from './ai.service.js';

class AIController {
  async generateStudyPlan(req, res, next) {
    try {
      const { subject, goals, durationDays } = req.body;
      
      if (!subject || !goals) {
        return res.status(400).json({ success: false, message: 'Subject and goals are required.' });
      }

      const plan = await aiService.generateStudyPlan(
        req.user._id, 
        subject, 
        goals, 
        parseInt(durationDays) || 7
      );
      
      res.status(200).json({ success: true, data: { plan } });
    } catch (error) { next(error); }
  }

  async solveDoubt(req, res, next) {
    try {
      const { question, context } = req.body;

      if (!question) {
        return res.status(400).json({ success: false, message: 'Question is required.' });
      }

      const result = await aiService.solveDoubt(req.user._id, question, context);
      
      res.status(200).json({ success: true, data: result });
    } catch (error) { next(error); }
  }
}

export default new AIController();
