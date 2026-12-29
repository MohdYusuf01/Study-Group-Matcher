import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineSparkles, HiOutlineLightBulb, HiOutlineCalendar, HiOutlineChevronDown, HiOutlineCheckCircle } from 'react-icons/hi';
import { generateStudyPlan, solveDoubt, clearDoubtAnswer } from '../../store/slices/aiSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AiToolsPage = () => {
  const dispatch = useDispatch();
  const { currentStudyPlan, doubtAnswer, isPlanLoading, isDoubtLoading } = useSelector(state => state.ai);

  // Tabs: 'plan' or 'doubt'
  const [activeTab, setActiveTab] = useState('plan');

  // Study Plan State
  const [planSubject, setPlanSubject] = useState('');
  const [planGoals, setPlanGoals] = useState('');
  const [planDuration, setPlanDuration] = useState(7);
  const [expandedDay, setExpandedDay] = useState(null);

  // Doubt Solver State
  const [doubtQuestion, setDoubtQuestion] = useState('');
  const [doubtContext, setDoubtContext] = useState('');

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (!planSubject.trim() || !planGoals.trim()) return toast.error('Subject and goals are required');
    
    const result = await dispatch(generateStudyPlan({
      subject: planSubject,
      goals: planGoals,
      durationDays: planDuration
    }));

    if (generateStudyPlan.rejected.match(result)) {
      toast.error(result.payload || 'Failed to generate study plan. Check OpenAI API Key.');
    }
  };

  const handleSolveDoubt = async (e) => {
    e.preventDefault();
    if (!doubtQuestion.trim()) return toast.error('Question is required');
    
    dispatch(clearDoubtAnswer());
    const result = await dispatch(solveDoubt({
      question: doubtQuestion,
      context: doubtContext
    }));

    if (solveDoubt.rejected.match(result)) {
      toast.error(result.payload || 'Failed to resolve doubt. Check OpenAI API Key.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <HiOutlineSparkles className="w-7 h-7 text-primary-400" />
          AI Study Tools
        </h1>
        <p className="text-surface-400 mt-1">Supercharge your learning with AI-powered personalized study plans and instant doubt resolution.</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-surface-900/50 p-1.5 rounded-2xl border border-surface-800 w-full max-w-md">
        <button 
          onClick={() => setActiveTab('plan')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'plan' ? 'bg-primary-600 text-white shadow-lg' : 'text-surface-400 hover:text-white'}`}
        >
          <HiOutlineCalendar className="w-5 h-5" /> Study Plan
        </button>
        <button 
          onClick={() => setActiveTab('doubt')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'doubt' ? 'bg-primary-600 text-white shadow-lg' : 'text-surface-400 hover:text-white'}`}
        >
          <HiOutlineLightBulb className="w-5 h-5" /> Doubt Solver
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* Left Column: Input Forms */}
        <div className="glass-card p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'plan' ? (
              <motion.form key="plan" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleGeneratePlan} className="space-y-4">
                <h2 className="text-xl font-bold text-white mb-6">Generate Study Plan</h2>
                <div>
                  <label className="input-label">Subject to Study</label>
                  <input type="text" className="input" placeholder="e.g. Data Structures and Algorithms" value={planSubject} onChange={(e) => setPlanSubject(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Specific Goals</label>
                  <textarea className="input min-h-[100px]" placeholder="e.g. I want to master trees and graphs for technical interviews." value={planGoals} onChange={(e) => setPlanGoals(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Duration (Days): {planDuration}</label>
                  <input type="range" min="1" max="30" className="w-full accent-primary-500" value={planDuration} onChange={(e) => setPlanDuration(Number(e.target.value))} />
                </div>
                <button type="submit" disabled={isPlanLoading} className="btn-primary w-full mt-4 h-12">
                  {isPlanLoading ? <Loader size="sm" /> : 'Generate Plan ✨'}
                </button>
              </motion.form>
            ) : (
              <motion.form key="doubt" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleSolveDoubt} className="space-y-4">
                <h2 className="text-xl font-bold text-white mb-6">AI Doubt Solver</h2>
                <div>
                  <label className="input-label">Your Question</label>
                  <textarea required className="input min-h-[100px]" placeholder="e.g. Why does the complexity of QuickSort degrade to O(n^2)?" value={doubtQuestion} onChange={(e) => setDoubtQuestion(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Context (Optional)</label>
                  <textarea className="input min-h-[80px]" placeholder="Paste any relevant code or text here..." value={doubtContext} onChange={(e) => setDoubtContext(e.target.value)} />
                </div>
                <button type="submit" disabled={isDoubtLoading} className="btn-primary w-full mt-4 h-12 bg-gradient-to-r from-violet-600 to-fuchsia-600 border-none shadow-lg shadow-violet-500/20">
                  {isDoubtLoading ? <Loader size="sm" /> : 'Resolve Doubt 💡'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Results Display */}
        <div className="glass-card p-6 overflow-y-auto max-h-[800px]">
          {activeTab === 'plan' ? (
            <>
              {isPlanLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-primary-400 gap-4">
                  <Loader size="lg" />
                  <p className="animate-pulse font-medium">Analyzing your profile and generating a personalized plan...</p>
                </div>
              ) : currentStudyPlan ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="bg-surface-800/50 p-5 rounded-2xl border border-surface-700">
                    <h3 className="text-xl font-bold text-white mb-2">{currentStudyPlan.title}</h3>
                    <p className="text-sm text-surface-300">{currentStudyPlan.overview}</p>
                  </div>
                  
                  <div className="space-y-3">
                    {currentStudyPlan.dailyPlan?.map((day, idx) => (
                      <div key={idx} className="border border-surface-700 rounded-xl overflow-hidden bg-surface-900/50">
                        <button 
                          onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
                          className="w-full flex items-center justify-between p-4 hover:bg-surface-800/50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-primary-900/50 text-primary-400 flex items-center justify-center font-bold border border-primary-500/20">
                              D{day.day}
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-sm">{day.topic}</h4>
                              <p className="text-xs text-surface-400">{day.estimatedMinutes} mins</p>
                            </div>
                          </div>
                          <HiOutlineChevronDown className={`w-5 h-5 text-surface-400 transition-transform ${expandedDay === idx ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                          {expandedDay === idx && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }} 
                              animate={{ height: 'auto', opacity: 1 }} 
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 pt-0 space-y-2 border-t border-surface-800 bg-surface-800/20">
                                {day.tasks.map((task, tidx) => (
                                  <div key={tidx} className="flex items-start gap-3 text-sm text-surface-300 bg-surface-950 p-3 rounded-lg border border-surface-800">
                                    <HiOutlineCheckCircle className="w-5 h-5 text-primary-500 shrink-0 mt-0.5" />
                                    <span>{task}</span>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-surface-500 text-center">
                  <HiOutlineCalendar className="w-16 h-16 mb-4 opacity-20" />
                  <p>Your generated study plan will appear here.</p>
                </div>
              )}
            </>
          ) : (
            <>
              {isDoubtLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-violet-400 gap-4">
                  <Loader size="lg" />
                  <p className="animate-pulse font-medium">Processing your question...</p>
                </div>
              ) : doubtAnswer ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-invert prose-primary max-w-none">
                  {/* Since we don't have a markdown parser installed yet, we just display the text pre-formatted, or the user can install react-markdown later */}
                  <div className="bg-surface-800/50 p-6 rounded-2xl border border-surface-700 text-surface-200 text-sm whitespace-pre-wrap leading-relaxed shadow-inner">
                    <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2"><HiOutlineSparkles className="text-violet-400" /> Explanation</h3>
                    {doubtAnswer}
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-surface-500 text-center">
                  <HiOutlineLightBulb className="w-16 h-16 mb-4 opacity-20" />
                  <p>AI explanations will appear here.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiToolsPage;
