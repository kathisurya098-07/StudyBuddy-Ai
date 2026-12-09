import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatFileSize } from '../utils/formatters';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ documents: 0, quizzes: 0, flashcards: 0, studyPlans: 0 });
  const [documents, setDocuments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [widgets, setWidgets] = useState({ progress: [], recommendations: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, docsRes, quizRes, widgetsRes] = await Promise.all([
          api.get('/profile/stats'),
          api.get('/documents'),
          api.get('/quiz/recent'),
          api.get('/profile/dashboard-widgets')
        ]);
        
        setStats(statsRes.data);
        setDocuments(docsRes.data.slice(0, 5)); // Keep top 5 latest
        setQuizzes(quizRes.data);
        setWidgets(widgetsRes.data);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleDeleteDoc = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      setDocuments(documents.filter(doc => doc.id !== id));
      // Re-trigger stats update
      const statsRes = await api.get('/profile/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-page-enter">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon="📄" value={stats.documents} label="PDFs Uploaded" gradient="from-primary/15 to-primary/5" />
        <StatCard icon="🧠" value={stats.quizzes} label="Quizzes Taken" gradient="from-secondary/15 to-secondary/5" />
        <StatCard icon="🃏" value={stats.flashcards} label="Flashcards Created" gradient="from-accent/15 to-accent/5" />
        <StatCard icon="📅" value={stats.studyPlans} label="Study Plans" gradient="from-success/15 to-success/5" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Documents */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-md flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-text-primary">Recent Documents</h2>
              <Link to="/upload" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                View All Uploads
              </Link>
            </div>

            {documents.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                <span className="text-4xl mb-4">📂</span>
                <h3 className="text-base font-bold text-text-primary mb-1">No documents uploaded</h3>
                <p className="text-sm text-muted max-w-xs leading-relaxed mb-6 font-semibold">
                  Upload study materials in PDF format to start summarizing and generating quizzes.
                </p>
                <Link to="/upload" className="bg-primary hover:bg-primary/90 text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 shadow-md">
                  Upload First PDF
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 text-xs font-bold text-muted uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Filename</th>
                      <th className="pb-3 font-semibold">Uploaded</th>
                      <th className="pb-3 font-semibold">Size</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc.id} className="border-b border-border/30 last:border-none group">
                        <td className="py-4 pr-3 max-w-[220px] truncate text-sm text-text-primary font-bold">
                          {doc.filename}
                        </td>
                        <td className="py-4 text-xs font-semibold text-muted">
                          {formatDate(doc.uploadDate)}
                        </td>
                        <td className="py-4 text-xs font-semibold text-muted">
                          {formatFileSize(doc.fileSize)}
                        </td>
                        <td className="py-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => navigate('/summarizer', { state: { docId: doc.id } })}
                            className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                            title="Summarize"
                          >
                            Summarize
                          </button>
                          <button
                            onClick={() => navigate('/chat', { state: { docId: doc.id } })}
                            className="bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                            title="Chat"
                          >
                            Chat
                          </button>
                          <button
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="bg-error/10 hover:bg-error/20 text-error border border-error/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                            title="Delete"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Study Progress Progress Bars */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-text-primary mb-6">Study Progress</h2>
            <div className="space-y-4">
              {(widgets?.progress || []).map((prog, idx) => {
                const colors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-success', 'bg-warning'];
                const colorClass = colors[idx % colors.length];
                return (
                  <div key={idx}>
                    <div className="flex justify-between items-center text-xs font-semibold text-muted mb-1.5">
                      <span className="text-text-primary truncate max-w-[220px]" title={prog.name}>{prog.name}</span>
                      <span>{prog.percentage}% Complete</span>
                    </div>
                    <div className="h-2 w-full bg-surface border border-border rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${prog.percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Quizzes & Recommendations */}
        <div className="space-y-6">
          {/* Recent Quizzes Widgets */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-text-primary mb-6">Recent Quizzes</h2>
            {(quizzes || []).length === 0 ? (
              <div className="py-8 text-center text-sm font-semibold text-muted">
                No quizzes completed yet.
              </div>
            ) : (
              <div className="space-y-4">
                {(quizzes || []).map((q) => {
                  const scorePercentage = Math.round(((q.score || 0) / 10) * 100); // assume 10 Qs or map dynamically
                  let badgeColor = 'bg-error/10 border-error/20 text-error';
                  if ((q.score || 0) >= 7) badgeColor = 'bg-success/10 border-success/20 text-success';
                  else if ((q.score || 0) >= 5) badgeColor = 'bg-warning/10 border-warning/20 text-warning';

                  return (
                    <div key={q.id || q._id || q.quizId} className="flex items-center justify-between p-3.5 bg-surface border border-border rounded-xl">
                      <div>
                        <div className="text-sm font-bold text-text-primary">
                          {(q.quizType || '').toUpperCase()} Exam
                        </div>
                        <div className="text-[10px] text-muted font-bold uppercase tracking-wider mt-0.5">
                          {formatDate(q.completedAt)}
                        </div>
                      </div>
                      <div className={`border rounded-lg px-2.5 py-1 text-xs font-black ${badgeColor}`}>
                        Score: {q.score}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Recommendations Widget */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-text-primary mb-6">AI Study Recommendations</h2>
            <div className="space-y-4">
              {(widgets?.recommendations || []).map((rec, idx) => {
                const bgColors = ['bg-primary/5 border-primary/20', 'bg-secondary/5 border-secondary/20', 'bg-accent/5 border-accent/20'];
                const bgClass = bgColors[idx % bgColors.length];
                return (
                  <div key={idx} className={`p-4 border rounded-xl flex items-start space-x-3 text-left ${bgClass}`}>
                    <span className="text-xl mt-0.5">{rec.icon}</span>
                    <div>
                      <h4 className="text-sm font-bold text-text-primary mb-1">{rec.title}</h4>
                      <p className="text-xs text-muted leading-relaxed font-semibold">
                        {rec.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
