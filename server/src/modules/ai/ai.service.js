import { OpenAI } from 'openai';
import env from '../../config/env.js';
import Profile from '../../models/Profile.js';

class AIService {
  constructor() {
    // Initialize OpenAI only if the key exists to prevent crashing if it's not configured yet
    if (env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    }
  }

  async generateStudyPlan(userId, subject, goals, durationDays) {
    if (!this.openai) {
      throw new Error('OpenAI API key is not configured. Please add OPENAI_API_KEY to your .env file.');
    }

    const profile = await Profile.findOne({ user: userId });
    const userContext = profile 
      ? `The student's major is ${profile.major}. They study at ${profile.university}. Their general skills are: ${profile.skills.join(', ')}.`
      : 'No background profile available.';

    const prompt = `
      You are an expert academic tutor and study planner. 
      Create a detailed ${durationDays}-day study plan for the subject: "${subject}".
      The student's specific goals for this plan are: "${goals}".
      
      Student Context: ${userContext}
      
      Format the output as a JSON object with the following structure:
      {
        "title": "A catchy title for the study plan",
        "overview": "A brief overview of the strategy",
        "dailyPlan": [
          {
            "day": 1,
            "topic": "Main topic for the day",
            "tasks": ["Task 1", "Task 2"],
            "estimatedMinutes": 120
          }
        ]
      }
      
      Ensure you output ONLY valid JSON without Markdown formatting like \`\`\`json.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      });

      const responseText = response.choices[0].message.content.trim();
      
      // Attempt to parse JSON. Sometimes LLMs add backticks even when instructed not to.
      let jsonStr = responseText;
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.substring(7, jsonStr.length - 3);
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.substring(3, jsonStr.length - 3);
      }
      
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error('OpenAI Study Plan Error:', error);
      throw new Error('Failed to generate study plan with AI. Please try again later.');
    }
  }

  async solveDoubt(userId, question, context) {
    if (!this.openai) {
      throw new Error('OpenAI API key is not configured. Please add OPENAI_API_KEY to your .env file.');
    }

    const prompt = `
      You are an expert AI Teaching Assistant.
      A student has asked the following question: "${question}"
      
      Context provided by the student: "${context || 'None'}"
      
      Provide a clear, educational, and encouraging step-by-step explanation. 
      Do not just give the direct answer; explain the underlying concepts so the student actually learns.
      Format your response in Markdown for readability.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
      });

      return {
        answer: response.choices[0].message.content,
      };
    } catch (error) {
      console.error('OpenAI Doubt Solver Error:', error);
      throw new Error('Failed to resolve doubt with AI. Please try again later.');
    }
  }
}

export default new AIService();
