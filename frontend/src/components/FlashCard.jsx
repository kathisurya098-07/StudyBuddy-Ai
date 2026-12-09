import React from 'react';

export const FlashCard = ({ front, back, isFlipped, onFlip }) => {
  return (
    <div 
      className="flashcard-container w-full h-[320px] md:h-[400px] cursor-pointer"
      onClick={onFlip}
    >
      <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
        
        {/* Card Front Side */}
        <div className="flashcard-front bg-gradient-to-br from-[#6366F1]/90 to-[#4F46E5] border border-primary/20 flex flex-col justify-between p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-4 right-4 text-xs font-bold uppercase tracking-widest text-white/40">
            Front (Concept)
          </div>
          <div className="flex-1 flex items-center justify-center text-center">
            <h3 className="text-xl md:text-2xl font-bold leading-snug px-4">
              {front}
            </h3>
          </div>
          <div className="text-center text-sm font-semibold text-white/60">
            Click Card or Button to Flip
          </div>
        </div>

        {/* Card Back Side */}
        <div className="flashcard-back bg-gradient-to-br from-[#8B5CF6]/90 to-[#7C3AED] border border-secondary/20 flex flex-col justify-between p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-4 right-4 text-xs font-bold uppercase tracking-widest text-white/40">
            Back (Explanation)
          </div>
          <div className="flex-1 flex items-center justify-center text-center overflow-y-auto">
            <p className="text-base md:text-lg font-medium leading-relaxed px-4 py-2">
              {back}
            </p>
          </div>
          <div className="text-center text-sm font-semibold text-white/60">
            Click to Flip Back
          </div>
        </div>

      </div>
    </div>
  );
};

export default FlashCard;
