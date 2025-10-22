'use client';

import { SessionState } from '@/lib/types';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

const STEP_NAMES = [
  'Destination',
  'Dates',
  'Budget',
  'Preferences',
  'Review',
  'Itinerary'
];

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="w-full mb-8">
      <div className="flex justify-between mb-2 text-sm">
        {STEP_NAMES.slice(0, totalSteps).map((name, idx) => (
          <div
            key={name}
            className={`flex-1 text-center transition-colors ${
              idx === currentStep
                ? 'text-purple-600 dark:text-purple-400 font-semibold'
                : idx < currentStep
                ? 'text-green-600 dark:text-green-400'
                : 'text-gray-400 dark:text-gray-600'
            }`}
          >
            {name}
          </div>
        ))}
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={0}
          aria-valuemax={totalSteps}
        />
      </div>
    </div>
  );
}
