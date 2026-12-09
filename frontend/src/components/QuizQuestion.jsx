import React from 'react';

export const QuizQuestion = ({
  questionObj,
  selectedAnswer,
  onSelectAnswer,
  revealResult = false,
  userAnswer = ''
}) => {
  if (!questionObj) return null;
  const { question, options = [], type, correct_answer, explanation } = questionObj;

  const handleTextChange = (e) => {
    onSelectAnswer(e.target.value);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-xl">
      {/* Question Header */}
      <div className="flex items-start space-x-3 mb-6">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20 text-primary font-bold text-sm select-none">
          Q
        </span>
        <h3 className="text-lg md:text-xl font-bold text-text-primary leading-snug">
          {question}
        </h3>
      </div>

      {/* Inputs / Choices */}
      {type === 'short_answer' ? (
        <div className="space-y-4">
          <textarea
            disabled={revealResult}
            value={revealResult ? userAnswer : selectedAnswer || ''}
            onChange={handleTextChange}
            placeholder="Type your answer here..."
            className="w-full min-h-[120px] bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-75"
          />
          {revealResult && (
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 mt-4">
              <div className="text-sm font-semibold text-primary mb-1">Expected Answer:</div>
              <div className="text-sm text-text-primary font-medium">{correct_answer}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {(options || []).map((option) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = correct_answer === option;
            const isUserSelection = userAnswer === option;

            let buttonClass = 'w-full text-left px-5 py-4 rounded-xl border border-border bg-surface transition-all duration-200 font-medium hover:border-primary/40 ';
            
            if (revealResult) {
              if (isCorrect) {
                buttonClass += 'border-success bg-success/10 text-success ';
              } else if (isUserSelection && !isCorrect) {
                buttonClass += 'border-error bg-error/10 text-error ';
              } else {
                buttonClass += 'opacity-50 ';
              }
            } else {
              if (isSelected) {
                buttonClass += 'border-primary bg-primary/10 text-primary ring-2 ring-primary/30 ';
              } else {
                buttonClass += 'hover:bg-card/70 ';
              }
            }

            return (
              <button
                key={option}
                disabled={revealResult}
                onClick={() => onSelectAnswer(option)}
                className={buttonClass}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation Reveal */}
      {revealResult && explanation && (
        <div className="mt-6 pt-5 border-t border-border/50">
          <h4 className="text-sm font-semibold text-accent mb-1 flex items-center space-x-1">
            <span>💡</span> <span>Explanation:</span>
          </h4>
          <p className="text-sm text-muted leading-relaxed font-normal">
            {explanation}
          </p>
        </div>
      )}
    </div>
  );
};

export default QuizQuestion;
