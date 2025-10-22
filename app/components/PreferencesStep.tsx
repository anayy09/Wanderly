'use client';

import { useState } from 'react';
import { UserPreferences } from '@/lib/types';
import Button from '@/components/Button';

interface PreferencesStepProps {
  onComplete: (preferences: UserPreferences) => void;
  initialValue?: UserPreferences;
}

export default function PreferencesStep({ onComplete, initialValue }: PreferencesStepProps) {
  const [pace, setPace] = useState<'relaxed' | 'moderate' | 'packed' | undefined>(initialValue?.pace);
  const [interests, setInterests] = useState<'nightlife' | 'culture' | 'balanced' | undefined>(initialValue?.interests);
  const [activities, setActivities] = useState<'outdoors' | 'food' | 'mixed' | undefined>(initialValue?.activities);
  const [photoSpots, setPhotoSpots] = useState(initialValue?.photoSpots || false);
  const [mustAvoid, setMustAvoid] = useState(initialValue?.mustAvoid?.join(', ') || '');

  const handleContinue = () => {
    onComplete({
      pace,
      interests,
      activities,
      photoSpots,
      mustAvoid: mustAvoid ? mustAvoid.split(',').map(s => s.trim()).filter(Boolean) : [],
    });
  };

  const canContinue = pace && interests && activities;

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Tell us your travel preferences
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Answer a few quick questions to personalize your itinerary.
      </p>

      <div className="space-y-8">
        {/* Pace */}
        <div>
          <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-3">
            What&apos;s your ideal travel pace?
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['relaxed', 'moderate', 'packed'] as const).map((option) => (
              <button
                key={option}
                onClick={() => setPace(option)}
                className={`p-4 rounded-lg border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                  pace === option
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-purple-300'
                }`}
              >
                <div className="font-medium capitalize">{option}</div>
                <div className="text-xs mt-1 opacity-75">
                  {option === 'relaxed' && '2-3 activities/day'}
                  {option === 'moderate' && '4-5 activities/day'}
                  {option === 'packed' && '6+ activities/day'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Interests */}
        <div>
          <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Nightlife or culture?
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['nightlife', 'culture', 'balanced'] as const).map((option) => (
              <button
                key={option}
                onClick={() => setInterests(option)}
                className={`p-4 rounded-lg border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                  interests === option
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-purple-300'
                }`}
              >
                <div className="font-medium capitalize">{option}</div>
                <div className="text-xs mt-1 opacity-75">
                  {option === 'nightlife' && 'Bars, clubs, evening scene'}
                  {option === 'culture' && 'Museums, history, arts'}
                  {option === 'balanced' && 'Mix of both'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div>
          <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Outdoors or food focus?
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['outdoors', 'food', 'mixed'] as const).map((option) => (
              <button
                key={option}
                onClick={() => setActivities(option)}
                className={`p-4 rounded-lg border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                  activities === option
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-purple-300'
                }`}
              >
                <div className="font-medium capitalize">{option}</div>
                <div className="text-xs mt-1 opacity-75">
                  {option === 'outdoors' && 'Hiking, nature, adventure'}
                  {option === 'food' && 'Culinary tours, restaurants'}
                  {option === 'mixed' && 'Variety of both'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Photo spots */}
        <div>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={photoSpots}
              onChange={(e) => setPhotoSpots(e.target.checked)}
              className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <span className="ml-3 text-gray-900 dark:text-white font-medium">
              Include Instagram-worthy photo spots
            </span>
          </label>
        </div>

        {/* Must avoid */}
        <div>
          <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Anything to avoid? (optional)
          </label>
          <input
            type="text"
            value={mustAvoid}
            onChange={(e) => setMustAvoid(e.target.value)}
            placeholder="e.g., crowds, heights, spicy food"
            className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
            Separate multiple items with commas
          </p>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Button onClick={handleContinue} disabled={!canContinue} size="lg">
          Continue to Itinerary
        </Button>
      </div>
    </div>
  );
}
