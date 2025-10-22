'use client';

import { SessionState } from '@/lib/types';

interface SessionSummaryProps {
  session: SessionState;
  onEdit: (step: number) => void;
}

export default function SessionSummary({ session, onEdit }: SessionSummaryProps) {
  if (session.currentStep === 0) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
        Trip Summary
      </h3>
      
      <div className="space-y-2 text-sm">
        {session.destination && (
          <div className="flex items-center justify-between group">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Destination: </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {session.destination.normalizedName}
              </span>
            </div>
            <button
              onClick={() => onEdit(0)}
              className="text-purple-600 dark:text-purple-400 hover:underline text-xs opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100"
              aria-label="Edit destination"
            >
              Edit
            </button>
          </div>
        )}

        {session.chosenDates && (
          <div className="flex items-center justify-between group">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Dates: </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(session.chosenDates.start).toLocaleDateString()} - {new Date(session.chosenDates.end).toLocaleDateString()}
              </span>
              {session.chosenDates.custom && (
                <span className="ml-2 text-xs text-gray-500">(custom)</span>
              )}
            </div>
            <button
              onClick={() => onEdit(1)}
              className="text-purple-600 dark:text-purple-400 hover:underline text-xs opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100"
              aria-label="Edit dates"
            >
              Edit
            </button>
          </div>
        )}

        {session.budgetMode && (
          <div className="flex items-center justify-between group">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Budget: </span>
              <span className="font-medium text-gray-900 dark:text-white capitalize">
                {session.budgetMode}
              </span>
            </div>
            <button
              onClick={() => onEdit(2)}
              className="text-purple-600 dark:text-purple-400 hover:underline text-xs opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100"
              aria-label="Edit budget mode"
            >
              Edit
            </button>
          </div>
        )}

        {session.preferences && (
          <div className="flex items-center justify-between group">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Preferences: </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {[
                  session.preferences.pace,
                  session.preferences.interests,
                  session.preferences.activities
                ].filter(Boolean).join(', ')}
              </span>
            </div>
            <button
              onClick={() => onEdit(3)}
              className="text-purple-600 dark:text-purple-400 hover:underline text-xs opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100"
              aria-label="Edit preferences"
            >
              Edit
            </button>
          </div>
        )}

        {session.trends?.enabled && (
          <div className="flex items-center">
            <span className="text-gray-600 dark:text-gray-400">Trend boost: </span>
            <span className="ml-2 px-2 py-0.5 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">
              Enabled
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
