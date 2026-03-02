'use client';

const STEPS = ['Import Report', 'Review Findings', 'Customize', 'Generated Letter'];

export default function ProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between mb-2">
        {STEPS.map((label, i) => {
          const step = i + 1;
          const isActive = step === currentStep;
          const isComplete = step < currentStep;
          return (
            <div key={label} className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                  isComplete
                    ? 'bg-[#C9A84C] border-[#C9A84C] text-white'
                    : isActive
                    ? 'bg-[#1B2A4A] border-[#1B2A4A] text-white'
                    : 'bg-white border-gray-300 text-gray-400'
                }`}
              >
                {isComplete ? '✓' : step}
              </div>
              <span className={`text-xs mt-1 text-center ${isActive ? 'text-[#1B2A4A] font-semibold' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-1">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              i + 1 <= currentStep ? 'bg-[#C9A84C]' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
