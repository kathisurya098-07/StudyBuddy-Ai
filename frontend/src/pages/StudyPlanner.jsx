import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const StudyPlanner = () => {
  const [subjects, setSubjects] = useState('');
  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(4);
  const [priorityTopics, setPriorityTopics] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null); // { weekly_schedule, priority_topics, revision_strategy }
  const [activeDay, setActiveDay] = useState('Monday');

  useEffect(() => {
    fetchRecentPlan();
  }, []);

  const fetchRecentPlan = async () => {
    try {
      const res = await api.get('/planner/recent');
      setPlan(res.data);
      // auto-select first day that has tasks
      const firstDayWithTasks = DAYS.find(
        (d) => res.data.weekly_schedule?.[d]?.length > 0
      );
      if (firstDayWithTasks) setActiveDay(firstDayWithTasks);
    } catch {
      // 404 = no plan yet, that's fine
    } finally {
      setIsLoadingRecent(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!subjects.trim()) { setError('Please enter at least one subject.'); return; }
    if (!examDate) { setError('Please select your exam date.'); return; }
    if (!priorityTopics.trim()) { setError('Please enter your priority topics.'); return; }

    setIsGenerating(true);
    try {
      const subjectList = subjects.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await api.post('/planner/generate', {
        subjects: subjectList,
        exam_date: examDate,
        daily_hours: dailyHours,
        priority_topics: priorityTopics,
      });
      setPlan(res.data);
      const firstDayWithTasks = DAYS.find(
        (d) => res.data.weekly_schedule?.[d]?.length > 0
      );
      if (firstDayWithTasks) setActiveDay(firstDayWithTasks);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate study plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const todayTasks = plan?.weekly_schedule?.[activeDay] || [];

  return (
    <div className="space-y-8 animate-page-enter">
      {/* Config Form */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h2 className="text-lg font-bold text-text-primary mb-6 text-left">Generate a Smart Study Plan</h2>

        {error && (
          <div className="mb-5 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span><span>{error}</span>
          </div>
        )}

        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Subjects */}
          <div className="flex flex-col text-left md:col-span-2">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">
              Subjects <span className="text-muted/60 normal-case font-normal">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              placeholder="e.g. Mathematics, Physics, Computer Networks"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold"
            />
          </div>

          {/* Exam Date */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Exam / Target Date</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold"
            />
          </div>

          {/* Daily Hours */}
          <div className="flex flex-col text-left">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wider">Daily Study Hours</label>
              <span className="text-sm font-extrabold text-primary">{dailyHours} hrs/day</span>
            </div>
            <input
              type="range"
              min="1"
              max="12"
              value={dailyHours}
              onChange={(e) => setDailyHours(parseInt(e.target.value))}
              className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-primary mt-3"
            />
          </div>

          {/* Priority Topics */}
          <div className="flex flex-col text-left md:col-span-2">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Priority Topics / Weak Areas</label>
            <textarea
              rows={2}
              value={priorityTopics}
              onChange={(e) => setPriorityTopics(e.target.value)}
              placeholder="e.g. Calculus derivatives, TCP/IP protocol stack, Normalization in databases..."
              className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold resize-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-primary/25 disabled:opacity-40"
            >
              {isGenerating ? 'Building your personalized plan...' : '📅 Generate Study Schedule'}
            </button>
          </div>
        </form>
      </div>

      {/* Plan Output */}
      {isLoadingRecent ? (
        <div className="bg-card border border-border rounded-2xl p-8 flex items-center justify-center">
          <LoadingSpinner size="md" />
        </div>
      ) : plan ? (
        <div className="space-y-6">
          {/* Strategy & Priority Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-md text-left">
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4">📌 Priority Topics</h3>
              <ul className="space-y-2">
                {(plan.priority_topics || []).map((topic, i) => (
                  <li key={i} className="flex items-start space-x-2 text-sm text-muted font-semibold">
                    <span className="text-primary mt-0.5">▸</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6 shadow-md text-left">
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4">🧭 Revision Strategy</h3>
              <p className="text-sm text-muted leading-relaxed font-semibold">{plan.revision_strategy}</p>
            </div>
          </div>

          {/* Weekly Calendar */}
          <div className="bg-card border border-border rounded-2xl shadow-md overflow-hidden">
            {/* Day Tab Row */}
            <div className="flex border-b border-border overflow-x-auto bg-[#131324]/50">
              {DAYS.map((day) => {
                const count = plan.weekly_schedule?.[day]?.length || 0;
                const isActive = activeDay === day;
                return (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={`flex flex-col items-center px-4 py-3 border-b-2 text-xs font-bold transition-all whitespace-nowrap min-w-[80px] ${
                      isActive
                        ? 'border-primary text-primary bg-primary/5'
                        : 'border-transparent text-muted hover:text-text-primary hover:bg-card/40'
                    }`}
                  >
                    <span>{day.slice(0, 3).toUpperCase()}</span>
                    {count > 0 && (
                      <span className={`mt-1 text-[9px] font-black px-1.5 py-0.5 rounded-full ${isActive ? 'bg-primary text-white' : 'bg-border text-muted'}`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Task List for Selected Day */}
            <div className="p-6 min-h-[200px]">
              {todayTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center opacity-60">
                  <span className="text-3xl mb-3">😴</span>
                  <p className="text-sm text-muted font-semibold">Rest day — no tasks scheduled for {activeDay}.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayTasks.map((task, i) => (
                    <div key={i} className="flex items-start space-x-4 p-4 bg-surface border border-border rounded-xl hover:border-primary/20 transition-all">
                      <div className="flex-shrink-0 text-center">
                        <div className="text-xs font-black text-primary bg-primary/10 border border-primary/20 rounded-lg px-2 py-1 whitespace-nowrap">
                          {task.time}
                        </div>
                        <div className="text-[10px] text-muted font-bold mt-1">{task.duration_mins}m</div>
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black text-accent uppercase tracking-wider mb-0.5">{task.subject}</div>
                        <div className="text-sm font-semibold text-text-primary">{task.task}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl flex flex-col items-center justify-center py-20 text-center shadow-md space-y-4">
          <span className="text-5xl">📅</span>
          <h3 className="text-base font-bold text-text-primary">No Study Plan Generated Yet</h3>
          <p className="text-sm text-muted font-semibold max-w-xs leading-relaxed">
            Fill in your subjects, exam date, and priority topics above to generate a personalized weekly study schedule.
          </p>
        </div>
      )}
    </div>
  );
};

export default StudyPlanner;
