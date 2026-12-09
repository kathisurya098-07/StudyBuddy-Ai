import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import ChatMessage from '../components/ChatMessage';
import LoadingSpinner from '../components/LoadingSpinner';

export const PDFChat = () => {
  const location = useLocation();
  
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    // Scroll to latest message
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents/');
      setDocuments(response.data);
      
      // Auto-select document if passed in from location state (e.g., Dashboard action)
      const passedDocId = location.state?.docId;
      if (passedDocId) {
        setSelectedDocId(passedDocId);
      } else if (response.data.length > 0) {
        setSelectedDocId(response.data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve documents.');
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !selectedDocId || isSending) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setError('');

    // Append user message locally
    const updatedMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    setIsSending(true);

    try {
      // Build format containing history excluding very long chunks
      // We pass the last 6 messages to keep tokens within reasonable bounds
      const conversationHistory = messages.slice(-6).map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await api.post('/chat/message', {
        document_id: selectedDocId,
        message: userMessage,
        conversation_history: conversationHistory,
      });

      // Append assistant reply
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.data.reply },
      ]);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate response.');
      // Remove the last user message if request failed completely to keep synchronization
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = async () => {
    if (messages.length === 0) return;
    try {
      const dummySessionId = 'session_' + selectedDocId;
      await api.delete(`/chat/clear/${dummySessionId}`);
      setMessages([]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-[75vh] flex flex-col md:flex-row gap-6 animate-page-enter">
      {/* Left Sidebar - Document Selector */}
      <div className="w-full md:w-[280px] bg-card border border-border rounded-2xl p-5 flex flex-col shadow-md">
        <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4 text-left">
          Select Material
        </h2>
        
        {isLoadingDocs ? (
          <div className="flex-1 flex items-center justify-center">
            <LoadingSpinner size="sm" />
          </div>
        ) : documents.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
            <span className="text-3xl mb-3">📂</span>
            <p className="text-xs text-muted font-bold">No documents uploaded.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2">
            {documents.map((doc) => {
              const isSelected = doc.id === selectedDocId;
              return (
                <button
                  key={doc.id}
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setMessages([]); // Reset chat context on document change
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-bold truncate transition-all duration-200 ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary font-black'
                      : 'border-border bg-surface text-muted hover:text-text-primary hover:border-primary/20'
                  }`}
                >
                  📄 {doc.filename}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column - Chat Panel */}
      <div className="flex-1 bg-card border border-border rounded-2xl flex flex-col shadow-md overflow-hidden relative">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-2 text-left">
            <span className="text-emerald-500 text-sm">●</span>
            <span className="text-sm font-bold text-text-primary">
              AI Study Assistant
            </span>
          </div>
          <button
            onClick={handleClearChat}
            disabled={messages.length === 0}
            className="text-xs font-bold text-error bg-error/10 hover:bg-error/20 border border-error/20 rounded-lg px-3 py-1.5 transition-all disabled:opacity-40"
          >
            Clear Conversation
          </button>
        </div>

        {/* Global Error Notice */}
        {error && (
          <div className="m-4 p-3.5 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        {/* Messages Feed Area */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#0C0C16]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-85">
              <span className="text-5xl mb-4">💬</span>
              <h3 className="text-base font-bold text-text-primary mb-1">
                Ask Questions about your notes
              </h3>
              <p className="text-xs text-muted max-w-sm leading-relaxed font-semibold">
                Select a document on the left, then ask questions. The AI will respond using context retrieved from the PDF slides.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <ChatMessage key={index} role={msg.role} content={msg.content} />
            ))
          )}
          {isSending && <ChatMessage role="assistant" content="" isTyping={true} />}
          <div ref={chatEndRef} />
        </div>

        {/* Send Action Input Footer */}
        <div className="p-4 border-t border-border bg-card">
          <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
            <input
              type="text"
              disabled={isSending || !selectedDocId}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                selectedDocId
                  ? "Ask anything about this document..."
                  : "Upload/Select a document to begin"
              }
              className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || !selectedDocId || !inputValue.trim()}
              className="bg-primary hover:bg-primary/95 text-white font-bold p-3 rounded-xl transition-all shadow-md shadow-primary/20 disabled:opacity-40"
            >
              🚀 Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PDFChat;
