import { body } from 'express-validator';

export const updateProfileValidation = [
  body('college')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('College name cannot exceed 100 characters'),

  body('branch')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Branch name cannot exceed 100 characters'),

  body('semester')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be between 1 and 12'),

  body('subjects')
    .optional()
    .isArray({ max: 20 })
    .withMessage('Cannot have more than 20 subjects'),

  body('subjects.*')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Subject cannot be empty'),

  body('skillLevel')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Skill level must be beginner, intermediate, or advanced'),

  body('studyGoals')
    .optional()
    .isArray()
    .withMessage('Study goals must be an array'),

  body('studyStyle')
    .optional()
    .isIn(['group_discussion', 'problem_solving', 'teaching_others', 'silent_study'])
    .withMessage('Invalid study style'),

  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be an array'),

  body('availability.*.day')
    .optional()
    .isIn(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
    .withMessage('Invalid day'),

  body('availability.*.startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be in HH:MM format'),

  body('availability.*.endTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('End time must be in HH:MM format'),

  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),

  body('category')
    .optional()
    .isIn(['placement_prep', 'university', 'competitive_exam', 'other'])
    .withMessage('Invalid category'),

  body('targetExam')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Target exam cannot exceed 50 characters'),
];
