import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import FlashCard from '../components/FlashCard';
import LoadingSpinner from '../components/LoadingSpinner';

export const Flashcards = () => {
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingSet, setIsLoadingSet] = useState(false);
  const [error, setError] = useState('');
  const [hasSet, setHasSet] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    if (selectedDocId) {
      fetchExistingSet(selectedDocId);
    }
  }, [selectedDocId]);

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/documents/');
      setDocuments(res.data);
      if (res.data.length > 0) setSelectedDocId(res.data[0].id);
    } catch (err) {
      setError('Failed to load documents.');
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const fetchExistingSet = async (docId) => {
    setIsLoadingSet(true);
    setFlashcards([]);
    setHasSet(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    try {
      const res = await api.get(`/flashcards/document/${docId}`);
      if (res.data && res.data.flashcards?.length > 0) {
        setFlashcards(res.data.flashcards);
        setHasSet(true);
      }
    } catch {
      // 404 = no set yet, that's fine
      setHasSet(false);
    } finally {
      setIsLoadingSet(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedDocId) return;
    setIsGenerating(true);
    setError('');
    try {
      const res = await api.post('/flashcards/generate', { document_id: selectedDocId });
      setFlashcards(res.data.flashcards);
      setHasSet(true);
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate flashcards.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((i) => Math.max(0, i - 1)), 150);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((i) => Math.min(flashcards.length - 1, i + 1)), 150);
  };

  const handleFlip = () => setIsFlipped((f) => !f);

  const progress = flashcards.length > 0 ? ((currentIndex + 1) / flashcards.length) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-page-enter">
      {/* Config card */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h2 className="text-lg font-bold text-text-primary mb-6 text-left">Flashcard Deck Generator</h2>

        {error && (
          <div className="mb-4 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span><span>{error}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Select Document</label>
            {isLoadingDocs ? (
              <div className="bg-surface border border-border rounded-xl px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-muted">Loading...</span>
                <LoadingSpinner size="sm" />
              </div>
            ) : (
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                disabled={isGenerating}
                className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 font-semibold w-full"
              >
                {documents.length === 0 ? (
                  <option>No documents uploaded yet</option>
                ) : (
                  documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>📄 {doc.filename}</option>
                  ))
                )}
              </select>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !selectedDocId || documents.length === 0}
            className="bg-primary hover:bg-primary/90 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-primary/25 disabled:opacity-40 whitespace-nowrap"
          >
            {isGenerating ? 'Generating...' : hasSet ? '🔄 Regenerate Deck' : '🃏 Generate Flashcards'}
          </button>
        </div>
      </div>

      {/* Flashcard Viewer */}
      {isLoadingSet || isGenerating ? (
        <div className="bg-card border border-border rounded-2xl flex items-center justify-center h-64 shadow-md">
          <div className="text-center space-y-3">
            <LoadingSpinner size="lg" />
            <p className="text-sm text-muted font-semibold">
              {isGenerating ? 'AI is crafting your flashcard deck...' : 'Loading saved deck...'}
            </p>
          </div>
        </div>
      ) : flashcards.length > 0 ? (
        <div className="space-y-6">
          {/* Progress bar & counter */}
          <div className="flex items-center justify-between text-sm font-semibold text-muted">
            <span>
              Card <span className="text-text-primary font-bold">{currentIndex + 1}</span> of {flashcards.length}
            </span>
            <span className="text-xs text-primary font-bold">
              {isFlipped ? '🔵 Showing Answer' : '⚪ Showing Concept'}
            </span>
          </div>
          <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* 3D Card */}
          <FlashCard
            front={flashcards[currentIndex].front}
            back={flashcards[currentIndex].back}
            isFlipped={isFlipped}
            onFlip={handleFlip}
          />

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex-1 bg-card border border-border text-muted hover:text-text-primary hover:border-primary/30 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-30"
            >
              ← Previous
            </button>
            <button
              onClick={handleFlip}
              className="flex-1 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary py-3 rounded-xl text-sm font-bold transition-all"
            >
              {isFlipped ? '↩ Show Front' : '↪ Flip Card'}
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex === flashcards.length - 1}
              className="flex-1 bg-card border border-border text-muted hover:text-text-primary hover:border-primary/30 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-30"
            >
              Next →
            </button>
          </div>

          {/* Card list grid (mini previews) */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-md">
            <h3 className="text-sm font-bold text-text-primary mb-4 text-left">All Cards</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {flashcards.map((fc, idx) => (
                <button
                  key={fc.id}
                  onClick={() => { setCurrentIndex(idx); setIsFlipped(false); }}
                  className={`p-2.5 border rounded-lg text-[10px] font-bold text-left truncate transition-all duration-200 ${
                    idx === currentIndex
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-surface text-muted hover:border-primary/30 hover:text-text-primary'
                  }`}
                >
                  {idx + 1}. {fc.front.slice(0, 30)}...
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl flex flex-col items-center justify-center py-20 text-center shadow-md space-y-4">
          <span className="text-5xl">🃏</span>
          <h3 className="text-base font-bold text-text-primary">No Flashcard Deck Yet</h3>
          <p className="text-sm text-muted font-semibold max-w-xs leading-relaxed">
            Select a document above and click "Generate Flashcards" to create an interactive study deck powered by Gemini AI.
          </p>
        </div>
      )}
    </div>
  );
};

export default Flashcards;
