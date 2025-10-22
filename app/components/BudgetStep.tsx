'use client';

import { useState } from 'react';
import { BudgetMode } from '@/lib/types';
import Button from '@/components/Button';

interface BudgetStepProps {
  onComplete: (mode: BudgetMode) => void;
  initialValue?: BudgetMode;
}

const BUDGET_OPTIONS = [
  {
    mode: 'backpacking' as BudgetMode,
    icon: '🎒',
    title: 'Backpacking',
    description: 'Hostels, street food, public transit. Authentic & affordable.',
    features: ['Hostels & dorms', 'Local street food', 'Public transportation', 'Free activities'],
  },
  {
    mode: 'balanced' as BudgetMode,
    icon: '⚖️',
    title: 'Balanced',
    description: 'Mid-range hotels, good restaurants, mix of experiences.',
    features: ['3-star hotels', 'Local restaurants', 'Mix of transit options', 'Popular attractions'],
  },
  {
    mode: 'luxury' as BudgetMode,
    icon: '✨',
    title: 'Luxury',
    description: 'Premium stays, fine dining, comfort-first experiences.',
    features: ['4-5 star hotels', 'Fine dining', 'Private transport', 'Premium experiences'],
  },
  {
    mode: 'business' as BudgetMode,
    icon: '💼',
    title: 'Business',
    description: 'Efficiency-focused with quality lodging and dining.',
    features: ['Business hotels', 'Quality dining', 'Efficient transport', 'Work-friendly spaces'],
  },
];

export default function BudgetStep({ onComplete, initialValue }: BudgetStepProps) {
  const [selected, setSelected] = useState<BudgetMode | null>(initialValue || null);

  const handleSelect = (mode: BudgetMode) => {
    setSelected(mode);
  };

  const handleContinue = () => {
    if (selected) {
      onComplete(selected);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white text-center">
        What&apos;s your travel budget style?
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8 text-center">
        This helps us tailor lodging, dining, and activity recommendations.
      </p>

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {BUDGET_OPTIONS.map((option) => (
          <button
            key={option.mode}
            onClick={() => handleSelect(option.mode)}
            className={`p-6 rounded-xl text-left transition-all border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
              selected === option.mode
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 dark:border-purple-400'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-300 dark:hover:border-purple-600'
            }`}
          >
            <div className="text-4xl mb-3">{option.icon}</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              {option.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {option.description}
            </p>
            <ul className="space-y-1">
              {option.features.map((feature, idx) => (
                <li key={idx} className="text-xs text-gray-500 dark:text-gray-500 flex items-center">
                  <span className="mr-2">•</span>
                  {feature}
                </li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <div className="text-center">
        <Button onClick={handleContinue} disabled={!selected} size="lg">
          Continue with {selected ? selected.charAt(0).toUpperCase() + selected.slice(1) : '...'} Mode
        </Button>
      </div>
    </div>
  );
}
