import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Profile from './src/models/Profile.js';

dotenv.config();

const MOCK_MAJORS = ['Computer Science', 'Data Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business', 'Psychology'];
const MOCK_COLLEGES = ['MIT', 'Stanford', 'Harvard', 'Local University', 'Tech Institute'];
const MOCK_SUBJECTS = ['Data Structures', 'Algorithms', 'Machine Learning', 'Web Development', 'Calculus', 'Physics', 'Marketing', 'Ethics'];
const MOCK_GOALS = ['Acing Finals', 'Interview Prep', 'Mastering Basics', 'Project Collaboration'];
const MOCK_STYLES = ['group_discussion', 'problem_solving', 'teaching_others', 'silent_study'];
const MOCK_SKILLS = ['beginner', 'intermediate', 'advanced'];

const generateAvailability = () => {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const avail = [];
  const numDays = Math.floor(Math.random() * 4) + 1; // 1 to 4 days
  
  for (let i = 0; i < numDays; i++) {
    const day = days[Math.floor(Math.random() * days.length)];
    if (!avail.find(a => a.day === day)) {
      avail.push({
        day,
        startTime: '10:00',
        endTime: '18:00'
      });
    }
  }
  return avail;
};

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/study-group-matcher');
    console.log('Connected.');

    console.log('Generating 15 mock users...');
    for (let i = 1; i <= 15; i++) {
      const email = `student${i}@example.com`;
      
      // Check if user already exists
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          name: `Mock Student ${i}`,
          email,
          password: 'password123',
          isVerified: true,
          role: 'student'
        });
      }

      // Check if profile exists
      let profile = await Profile.findOne({ user: user._id });
      if (!profile) {
        // Random selections
        const subjectsCount = Math.floor(Math.random() * 3) + 1;
        const shuffledSubjects = [...MOCK_SUBJECTS].sort(() => 0.5 - Math.random());
        const subjects = shuffledSubjects.slice(0, subjectsCount);

        const goalsCount = Math.floor(Math.random() * 2) + 1;
        const shuffledGoals = [...MOCK_GOALS].sort(() => 0.5 - Math.random());
        const studyGoals = shuffledGoals.slice(0, goalsCount);

        await Profile.create({
          user: user._id,
          college: MOCK_COLLEGES[Math.floor(Math.random() * MOCK_COLLEGES.length)],
          branch: MOCK_MAJORS[Math.floor(Math.random() * MOCK_MAJORS.length)],
          semester: Math.floor(Math.random() * 8) + 1,
          subjects,
          skillLevel: MOCK_SKILLS[Math.floor(Math.random() * MOCK_SKILLS.length)],
          studyGoals,
          studyStyle: MOCK_STYLES[Math.floor(Math.random() * MOCK_STYLES.length)],
          availability: generateAvailability(),
          category: 'university',
          bio: `Hi, I am student ${i} looking for study partners to collaborate with!`
        });
      }
    }

    console.log('✅ Successfully seeded the database with 15 mock users!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
