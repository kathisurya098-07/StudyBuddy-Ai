import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const Landing = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const features = [
    { title: 'Upload & Manage PDFs', desc: 'Securely upload course materials and study documents up to 10MB.', icon: '📂' },
    { title: 'AI Summarization', desc: 'Instantly condense heavy readings into concise notes or exam revision sheets.', icon: '📝' },
    { title: 'Quiz Generator', desc: 'Auto-generate MCQs, True/False, or Short Answer challenges to test yourself.', icon: '🧠' },
    { title: 'Flashcard Creator', desc: 'Generate interactive 3D-flipping flashcard decks with smart AI generation.', icon: '🃏' },
    { title: 'PDF Chat (RAG)', desc: 'Ask questions directly to your PDF and receive sourced educational answers.', icon: '💬' },
    { title: 'Smart Study Planner', desc: 'Build organized, calendar-based study schedules aligned with your exam dates.', icon: '📅' },
  ];

  const faqs = [
    { q: 'How does the PDF Chat (RAG) work?', a: 'When you upload a PDF, StudyBuddy extracts its text and breaks it into contextual paragraphs. When you ask a question in chat, the AI retrieves the most relevant chunks of text from your document to construct a factual, context-aware answer.' },
    { q: 'What is the maximum file size I can upload?', a: 'You can upload PDF files up to 10MB. Files larger than this will be rejected by our secure file validation middleware.' },
    { q: 'Can I generate quizzes from any subject?', a: 'Yes! As long as you upload a document containing text on that subject, StudyBuddy AI can generate tailored multiple-choice, true/false, or short-answer questions.' },
    { q: 'Is my data safe and private?', a: 'Absolutely. All uploaded documents are sandboxed in user-specific directories and are only accessible by you. We do not use your study documents for public training.' },
    { q: 'Is there a limit on AI requests?', a: 'No, the free tier allows generous daily queries. Premium allocations are listed under Settings for detailed tracking.' }
  ];

  const testimonials = [
    { name: 'Sarah Jenkins', role: 'Medical Student', text: 'Chatting with my PDF textbook completely changed how I study. I can pull definitions instantly without endless scrolling.', avatar: '🩺' },
    { name: 'Alex Rivera', role: 'Computer Science Major', text: 'The flashcard creator is amazing. It made 20 flashcards for my network theory exam in 15 seconds, and I got an A!', avatar: '💻' },
    { name: 'Chloe Chen', role: 'High School Senior', text: 'The personalized study planner keeps me accountable. It broke down chemistry revision into daily, manageable tasks.', avatar: '🧪' }
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-surface text-text-primary relative overflow-hidden flex flex-col">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] animate-float-slow pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-secondary/10 blur-[120px] animate-float-medium pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10 relative">
        <div className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent select-none">
          🎓 StudyBuddy
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-sm font-semibold text-muted hover:text-text-primary transition-all duration-200">
            Sign In
          </Link>
          <Link to="/register" className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 max-w-7xl mx-auto px-6 pt-16 pb-20 text-center relative z-10 flex flex-col items-center justify-center">
        <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8 text-xs font-semibold text-accent tracking-wide backdrop-blur-md">
          <span>🚀</span> <span>Introducing StudyBuddy AI 2.0</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl leading-[1.1] mb-6">
          Study <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">Smarter, Not Harder</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted max-w-2xl leading-relaxed mb-10 font-medium">
          Upload your notes, chat with PDFs, generate practice quizzes, and build flashcards — all powered by advanced Google Gemini AI.
        </p>

        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-20">
          <Link to="/register" className="bg-primary hover:bg-primary/90 text-white font-bold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-primary/25 text-base">
            Get Started Free
          </Link>
          <a href="#features" className="bg-white/5 hover:bg-white/10 text-text-primary border border-white/10 rounded-xl px-8 py-4 text-base font-bold transition-all duration-200 backdrop-blur-md">
            See How It Works
          </a>
        </div>

        {/* Floating Mock UI Card */}
        <div className="w-full max-w-4xl bg-card border border-border rounded-2xl shadow-2xl p-4 md:p-6 animate-float pointer-events-none relative">
          <div className="flex items-center space-x-2 pb-4 border-b border-border">
            <span className="w-3 h-3 rounded-full bg-error" />
            <span className="w-3 h-3 rounded-full bg-warning" />
            <span className="w-3 h-3 rounded-full bg-success" />
            <span className="text-xs text-muted font-medium ml-4">PDF Chat Assistant — Operating Systems Chapter 3.pdf</span>
          </div>
          <div className="h-[240px] md:h-[300px] flex flex-col justify-end p-4 space-y-4 text-left">
            <div className="bg-card border border-border rounded-xl p-3 max-w-[70%] text-sm text-muted">
              Explain how virtual memory paging handles page faults.
            </div>
            <div className="bg-primary/10 border border-primary/20 text-primary rounded-xl p-4 max-w-[85%] text-sm self-end">
              When a program requests a memory address not currently in physical RAM, the MMU triggers a page fault. The operating system intercepts this, fetches the corresponding page from auxiliary disk swap space, loads it into an empty physical frame, updates the page table, and resumes the instruction!
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="w-full bg-[#090911]/50 border-y border-border py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
              Equipped with Everything You Need
            </h2>
            <p className="text-muted max-w-lg mx-auto text-base">
              A comprehensive toolkit tailored to speed up comprehension and ace your exams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat) => (
              <div key={feat.title} className="feature-card bg-card border border-border p-6 rounded-2xl shadow-lg relative flex flex-col text-left group">
                <div className="text-3xl mb-4 w-12 h-12 bg-surface/50 border border-border flex items-center justify-center rounded-xl shadow-inner">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="w-full py-24 max-w-7xl mx-auto px-6 relative z-10 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-16">
          Study in Three Simple Steps
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="flex flex-col items-center">
            <span className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary font-black text-xl flex items-center justify-center mb-6">1</span>
            <h3 className="text-lg font-bold mb-2">Upload your PDF</h3>
            <p className="text-sm text-muted max-w-xs leading-relaxed">Upload any study slides, research papers, or syllabus textbooks under 10MB.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="w-12 h-12 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary font-black text-xl flex items-center justify-center mb-6">2</span>
            <h3 className="text-lg font-bold mb-2">Choose your AI tool</h3>
            <p className="text-sm text-muted max-w-xs leading-relaxed">Generate mock exams, flip through dynamic flashcards, or summarize hard topics.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 text-accent font-black text-xl flex items-center justify-center mb-6">3</span>
            <h3 className="text-lg font-bold mb-2">Learn & Ace your exams</h3>
            <p className="text-sm text-muted max-w-xs leading-relaxed">Study interactively and trace information back to original sources effortlessly.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="w-full bg-[#090911]/50 border-t border-border py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-16">
            Loved by Students Worldwide
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-card border border-border p-6 rounded-2xl flex flex-col justify-between text-left shadow-lg">
                <p className="text-sm text-text-primary leading-relaxed italic mb-6">
                  "{t.text}"
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-lg">
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text-primary">{t.name}</h4>
                    <span className="text-xs text-muted font-medium">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="w-full py-24 max-w-4xl mx-auto px-6 relative z-10">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center mb-16">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div key={index} className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-300">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-base hover:text-primary transition-colors focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <span className={`text-muted transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
                </button>
                <div
                  className={`transition-all duration-300 ease-in-out border-t border-border/40 ${
                    isOpen ? 'max-h-[300px] p-5 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
                  }`}
                >
                  <p className="text-sm text-muted leading-relaxed font-normal">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-border bg-card mt-auto py-10 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0">
          <div className="text-lg font-black tracking-tight text-muted/80 select-none">
            🎓 StudyBuddy AI
          </div>
          <div className="flex space-x-6 text-sm font-semibold text-muted">
            <a href="#features" className="hover:text-text-primary transition-colors">Features</a>
            <a href="/login" className="hover:text-text-primary transition-colors">Sign In</a>
            <a href="/register" className="hover:text-text-primary transition-colors">Register</a>
          </div>
          <div className="text-xs text-muted font-medium">
            &copy; {new Date().getFullYear()} StudyBuddy AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
