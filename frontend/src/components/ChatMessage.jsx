import React from 'react';

export const ChatMessage = ({ role, content, isTyping = false }) => {
  const isUser = role === 'user';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-page-enter`}>
      <div className={`flex max-w-[80%] items-start space-x-3`}>
        {/* Assistant Avatar */}
        {!isUser && (
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary/15 text-secondary border border-secondary/20 shadow-inner flex-shrink-0 text-sm">
            🤖
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={`rounded-2xl px-5 py-3.5 shadow-md leading-relaxed text-sm font-medium ${
            isUser
              ? 'bg-primary text-white rounded-tr-none'
              : 'bg-card border border-border text-text-primary rounded-tl-none'
          }`}
        >
          {isTyping ? (
            <div className="flex items-center space-x-1.5 py-1 px-0.5">
              <span className="w-2.5 h-2.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2.5 h-2.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2.5 h-2.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <div className="whitespace-pre-line text-left break-words">
              {content}
            </div>
          )}
        </div>

        {/* User Avatar */}
        {isUser && (
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/15 text-primary border border-primary/20 shadow-inner flex-shrink-0 text-sm">
            👤
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
