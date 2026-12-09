import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import SkeletonLoader from '../components/SkeletonLoader';

export const NotesSummarizer = () => {
  const location = useLocation();

  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [summaryType, setSummaryType] = useState('short'); // short, detailed, bullet_points, exam_notes
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const summaryTabs = [
    { id: 'short', name: 'Short Summary', icon: '📝' },
    { id: 'detailed', name: 'Detailed Summary', icon: '📚' },
    { id: 'bullet_points', name: 'Key Bullet Points', icon: '📍' },
    { id: 'exam_notes', name: 'Exam Revision Notes', icon: '🎓' },
  ];

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents/');
      setDocuments(response.data);
      
      const passedDocId = location.state?.docId;
      if (passedDocId) {
        setSelectedDocId(passedDocId);
      } else if (response.data.length > 0) {
        setSelectedDocId(response.data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve uploaded documents.');
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!selectedDocId) return;
    setIsGenerating(true);
    setSummary('');
    setError('');
    setCopied(false);

    try {
      const response = await api.post('/summarizer/generate', {
        document_id: selectedDocId,
        summary_type: summaryType,
      });
      setSummary(response.data.summary);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate study summary. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = (text) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).length;
  };

  return (
    <div className="space-y-8 animate-page-enter">
      {/* Configuration Header Card */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h2 className="text-lg font-bold text-text-primary mb-6 text-left">Generate Study Summary</h2>
        
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {/* Document Selector */}
          <div className="flex flex-col text-left md:col-span-2">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Select Document</label>
            {isLoadingDocs ? (
              <div className="bg-surface border border-border rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-muted">Loading documents...</span>
                <LoadingSpinner size="sm" />
              </div>
            ) : documents.length === 0 ? (
              <select disabled className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-muted focus:outline-none w-full">
                <option>No documents uploaded yet. Go to Upload PDF first.</option>
              </select>
            ) : (
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all w-full font-semibold"
              >
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    📄 {doc.filename}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Action Button */}
          <button
            onClick={handleGenerateSummary}
            disabled={isGenerating || !selectedDocId}
            className="bg-primary hover:bg-primary/90 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-primary/25 disabled:opacity-40"
          >
            {isGenerating ? 'Summarizing...' : 'Generate Summary'}
          </button>
        </div>
      </div>

      {/* Tabs and Output Panel */}
      <div className="bg-card border border-border rounded-2xl shadow-md overflow-hidden flex flex-col">
        {/* Tab Items */}
        <div className="flex border-b border-border bg-[#131324]/50 overflow-x-auto">
          {summaryTabs.map((tab) => {
            const isActive = summaryType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSummaryType(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted hover:text-text-primary hover:bg-card/40'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="p-6 md:p-8 flex-1 flex flex-col bg-[#0C0C16] min-h-[300px]">
          {isGenerating ? (
            <div className="py-12 space-y-6">
              <SkeletonLoader lines={6} />
            </div>
          ) : summary ? (
            <div className="flex-1 flex flex-col justify-between space-y-6">
              {/* Copy & stats header */}
              <div className="flex items-center justify-between pb-4 border-b border-border/40">
                <span className="text-xs font-semibold text-muted">
                  Word Count: <span className="text-text-primary font-bold">{wordCount(summary)}</span>
                </span>
                <button
                  onClick={handleCopy}
                  className="bg-secondary/15 hover:bg-secondary/25 text-secondary border border-secondary/35 rounded-xl px-4 py-2 text-xs font-bold transition-all"
                >
                  {copied ? '✓ Copied' : '📋 Copy to Clipboard'}
                </button>
              </div>

              {/* Formatted Summary text */}
              <div className="text-sm md:text-base text-text-primary/90 leading-relaxed text-left font-medium whitespace-pre-line break-words max-w-4xl">
                {summary}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16 opacity-85">
              <span className="text-5xl mb-4">📝</span>
              <h3 className="text-base font-bold text-text-primary mb-1">Summary Output Area</h3>
              <p className="text-xs text-muted max-w-sm leading-relaxed font-semibold">
                Configure your document, select a summary tab type above, and click "Generate Summary" to run Google Gemini models.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotesSummarizer;
