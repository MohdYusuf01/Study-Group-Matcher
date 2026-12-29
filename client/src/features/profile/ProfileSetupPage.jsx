import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineUser,
  HiOutlineBookOpen,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineArrowRight,
  HiOutlineArrowLeft,
  HiOutlineAcademicCap,
  HiOutlineX,
} from 'react-icons/hi';
import { updateProfile, fetchMyProfile } from '../../store/slices/profileSlice';
import toast from 'react-hot-toast';

// ─── Constants ─────────────────────────────────────────────────

const SUBJECTS = [
  'Data Structures', 'Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks',
  'Web Development', 'React', 'Node.js', 'Python', 'Java', 'C++', 'Machine Learning',
  'System Design', 'Aptitude', 'Verbal Reasoning', 'Quantitative Analysis',
  'GATE Preparation', 'CAT Preparation', 'UPSC Preparation', 'MongoDB',
  'Express.js', 'JavaScript', 'TypeScript', 'SQL', 'OOP', 'Cloud Computing',
];

const STUDY_GOALS = [
  'Placement Preparation', 'University Exams', 'GATE', 'CAT', 'UPSC', 'SSC',
  'Skill Building', 'Project Work', 'Research', 'Competitive Programming',
  'Interview Preparation', 'DSA Mastery', 'Full Stack Development',
];

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const STEPS = [
  { id: 0, title: 'Personal Info', icon: HiOutlineUser },
  { id: 1, title: 'Subjects & Skills', icon: HiOutlineBookOpen },
  { id: 2, title: 'Study Preferences', icon: HiOutlineAcademicCap },
  { id: 3, title: 'Availability', icon: HiOutlineClock },
];

// ─── Component ─────────────────────────────────────────────────

const ProfileSetupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { myProfile, isLoading } = useSelector((state) => state.profile);
  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState({
    college: '',
    branch: '',
    semester: '',
    bio: '',
    category: 'university',
    targetExam: '',
    subjects: [],
    skillLevel: 'beginner',
    studyGoals: [],
    studyStyle: 'group_discussion',
    availability: [],
    interests: [],
  });

  // Load existing profile
  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  useEffect(() => {
    if (myProfile) {
      setFormData({
        college: myProfile.college || '',
        branch: myProfile.branch || '',
        semester: myProfile.semester || '',
        bio: myProfile.bio || '',
        category: myProfile.category || 'university',
        targetExam: myProfile.targetExam || '',
        subjects: myProfile.subjects || [],
        skillLevel: myProfile.skillLevel || 'beginner',
        studyGoals: myProfile.studyGoals || [],
        studyStyle: myProfile.studyStyle || 'group_discussion',
        availability: myProfile.availability || [],
        interests: myProfile.interests || [],
      });
    }
  }, [myProfile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleArrayItem = (field, item) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((i) => i !== item)
        : [...prev[field], item],
    }));
  };

  const addAvailability = (day) => {
    setFormData((prev) => ({
      ...prev,
      availability: [
        ...prev.availability,
        { day, startTime: '09:00', endTime: '12:00' },
      ],
    }));
  };

  const removeAvailability = (index) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.filter((_, i) => i !== index),
    }));
  };

  const updateAvailability = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      ),
    }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const data = {
      ...formData,
      semester: formData.semester ? parseInt(formData.semester) : undefined,
    };

    const result = await dispatch(updateProfile(data));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile saved successfully!');
      navigate('/matches');
    } else {
      toast.error('Failed to save profile');
    }
  };

  // ─── Step Renderers ────────────────────────────────────────

  const renderStep0 = () => (
    <div className="space-y-5">
      <div>
        <label className="input-label">Category</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'placement_prep', label: '💻 Placement Prep', desc: 'DSA, Interviews' },
            { value: 'university', label: '🎓 University', desc: 'Semester Courses' },
            { value: 'competitive_exam', label: '🏆 Competitive Exam', desc: 'GATE, CAT, UPSC' },
            { value: 'other', label: '📚 Other', desc: 'Self Learning' },
          ].map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setFormData({ ...formData, category: cat.value })}
              className={`p-4 rounded-xl border text-left transition-all duration-200
                ${formData.category === cat.value
                  ? 'bg-primary-500/15 border-primary-500/30 text-white'
                  : 'bg-surface-800/50 border-surface-700 text-surface-400 hover:border-surface-600'
                }`}
            >
              <div className="text-lg mb-1">{cat.label}</div>
              <div className="text-xs text-surface-500">{cat.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {formData.category === 'competitive_exam' && (
        <div>
          <label htmlFor="profile-target-exam" className="input-label">Target Exam</label>
          <input
            id="profile-target-exam"
            name="targetExam"
            value={formData.targetExam}
            onChange={handleChange}
            placeholder="e.g., GATE 2026"
            className="input"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="profile-college" className="input-label">College / University</label>
          <input
            id="profile-college"
            name="college"
            value={formData.college}
            onChange={handleChange}
            placeholder="e.g., IIT Delhi"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="profile-branch" className="input-label">Branch / Department</label>
          <input
            id="profile-branch"
            name="branch"
            value={formData.branch}
            onChange={handleChange}
            placeholder="e.g., Computer Science"
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="profile-semester" className="input-label">Current Semester</label>
        <select
          id="profile-semester"
          name="semester"
          value={formData.semester}
          onChange={handleChange}
          className="input"
        >
          <option value="">Select semester</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="profile-bio" className="input-label">Bio (Optional)</label>
        <textarea
          id="profile-bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Tell us about yourself..."
          className="input min-h-[100px] resize-none"
          maxLength={500}
        />
        <p className="text-xs text-surface-500 mt-1">{formData.bio.length}/500</p>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="input-label">Select Your Subjects</label>
        <p className="text-xs text-surface-500 mb-3">Choose the subjects you're studying or preparing for</p>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() => toggleArrayItem('subjects', subject)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${formData.subjects.includes(subject)
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'bg-surface-800/50 text-surface-400 border border-surface-700 hover:border-surface-600'
                }`}
            >
              {formData.subjects.includes(subject) && '✓ '}
              {subject}
            </button>
          ))}
        </div>
        <p className="text-xs text-surface-500 mt-2">
          {formData.subjects.length} subject{formData.subjects.length !== 1 ? 's' : ''} selected
        </p>
      </div>

      <div>
        <label className="input-label">Skill Level</label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'beginner', label: '🌱 Beginner', desc: 'Just starting' },
            { value: 'intermediate', label: '📈 Intermediate', desc: 'Good foundation' },
            { value: 'advanced', label: '🚀 Advanced', desc: 'Deep expertise' },
          ].map((level) => (
            <button
              key={level.value}
              type="button"
              onClick={() => setFormData({ ...formData, skillLevel: level.value })}
              className={`p-4 rounded-xl border text-center transition-all duration-200
                ${formData.skillLevel === level.value
                  ? 'bg-primary-500/15 border-primary-500/30 text-white'
                  : 'bg-surface-800/50 border-surface-700 text-surface-400 hover:border-surface-600'
                }`}
            >
              <div className="text-xl mb-1">{level.label.split(' ')[0]}</div>
              <div className="text-sm font-medium">{level.label.split(' ')[1]}</div>
              <div className="text-xs text-surface-500 mt-1">{level.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <label className="input-label">Study Goals</label>
        <p className="text-xs text-surface-500 mb-3">What are you working towards?</p>
        <div className="flex flex-wrap gap-2">
          {STUDY_GOALS.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => toggleArrayItem('studyGoals', goal)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${formData.studyGoals.includes(goal)
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-surface-800/50 text-surface-400 border border-surface-700 hover:border-surface-600'
                }`}
            >
              {formData.studyGoals.includes(goal) && '✓ '}
              {goal}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="input-label">Preferred Study Style</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'group_discussion', label: '💬 Group Discussion', desc: 'Learn by talking through concepts' },
            { value: 'problem_solving', label: '🧩 Problem Solving', desc: 'Practice problems together' },
            { value: 'teaching_others', label: '🎓 Teaching Others', desc: 'Teach to reinforce learning' },
            { value: 'silent_study', label: '🤫 Silent Study', desc: 'Study together quietly' },
          ].map((style) => (
            <button
              key={style.value}
              type="button"
              onClick={() => setFormData({ ...formData, studyStyle: style.value })}
              className={`p-4 rounded-xl border text-left transition-all duration-200
                ${formData.studyStyle === style.value
                  ? 'bg-primary-500/15 border-primary-500/30 text-white'
                  : 'bg-surface-800/50 border-surface-700 text-surface-400 hover:border-surface-600'
                }`}
            >
              <div className="text-sm font-medium mb-1">{style.label}</div>
              <div className="text-xs text-surface-500">{style.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      <div>
        <label className="input-label">Weekly Availability</label>
        <p className="text-xs text-surface-500 mb-3">When are you free to study? Add time slots for matching.</p>

        {/* Add day buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {DAYS.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => addAvailability(day)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-800 border
                       border-surface-700 text-surface-400 hover:border-primary-500/30
                       hover:text-primary-400 transition-all capitalize"
            >
              + {day.slice(0, 3)}
            </button>
          ))}
        </div>

        {/* Time slots */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          <AnimatePresence>
            {formData.availability.map((slot, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 border border-surface-700"
              >
                <span className="text-sm font-medium text-primary-400 capitalize w-16">
                  {slot.day.slice(0, 3)}
                </span>
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateAvailability(index, 'startTime', e.target.value)}
                  className="input py-2 px-3 w-32 text-sm"
                />
                <span className="text-surface-500 text-sm">to</span>
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateAvailability(index, 'endTime', e.target.value)}
                  className="input py-2 px-3 w-32 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeAvailability(index)}
                  className="p-1.5 rounded-lg text-surface-500 hover:text-red-400
                           hover:bg-red-500/10 transition-colors"
                >
                  <HiOutlineX className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {formData.availability.length === 0 && (
          <div className="text-center py-8 text-surface-500 text-sm">
            Click a day above to add your available time slots
          </div>
        )}
      </div>
    </div>
  );

  const stepRenderers = [renderStep0, renderStep1, renderStep2, renderStep3];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          {myProfile ? 'Edit Your Profile' : 'Set Up Your Profile'}
        </h1>
        <p className="text-surface-400">
          Complete your profile to get matched with compatible study partners
        </p>
      </motion.div>

      {/* Step Indicators */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1">
            <button
              onClick={() => setCurrentStep(index)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                       transition-all duration-200 w-full
                ${index === currentStep
                  ? 'bg-primary-500/15 text-primary-400'
                  : index < currentStep
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'text-surface-500'
                }`}
            >
              {index < currentStep ? (
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <step.icon className="w-5 h-5 shrink-0" />
              )}
              <span className="hidden sm:inline truncate">{step.title}</span>
            </button>
            {index < STEPS.length - 1 && (
              <div className={`w-8 h-px mx-1 shrink-0 ${
                index < currentStep ? 'bg-emerald-500/30' : 'bg-surface-700'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="glass-card p-6 sm:p-8"
      >
        <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          {(() => { const Icon = STEPS[currentStep].icon; return <Icon className="w-5 h-5 text-primary-400" />; })()}
          {STEPS[currentStep].title}
        </h2>

        {stepRenderers[currentStep]()}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-surface-700/50">
          {currentStep > 0 ? (
            <button onClick={handleBack} className="btn-ghost text-sm">
              <HiOutlineArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < STEPS.length - 1 ? (
            <button onClick={handleNext} className="btn-primary text-sm">
              Next
              <HiOutlineArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="btn-primary text-sm"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </div>
              ) : (
                <>
                  <HiOutlineCheckCircle className="w-4 h-4" />
                  Save & Find Matches
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileSetupPage;
