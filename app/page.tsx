'use client';

import { useState, useEffect } from 'react';
import { SessionState, Destination, BudgetMode, UserPreferences } from '@/lib/types';
import { sessionStorage, createInitialSession } from '@/lib/session-storage';
import ProgressBar from '@/components/ProgressBar';
import SessionSummary from '@/components/SessionSummary';
import DestinationStep from './components/DestinationStep';
import DateStep from './components/DateStep';
import BudgetStep from './components/BudgetStep';
import PreferencesStep from './components/PreferencesStep';
import ItineraryStep from './components/ItineraryStep';
import Button from '@/components/Button';

export default function Home() {
  const [session, setSession] = useState<SessionState>(createInitialSession());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = sessionStorage.get();
    if (saved) {
      setSession(saved);
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      sessionStorage.save(session);
    }
  }, [session, mounted]);

  const handleDestinationComplete = (destination: Destination) => {
    setSession(prev => ({
      ...prev,
      destination,
      currentStep: 1,
    }));
  };

  const handleDateComplete = (dates: { start: string; end: string; custom: boolean }) => {
    setSession(prev => ({
      ...prev,
      chosenDates: dates,
      currentStep: 2,
    }));
  };

  const handleBudgetComplete = (budgetMode: BudgetMode) => {
    setSession(prev => ({
      ...prev,
      budgetMode,
      currentStep: 3,
    }));
  };

  const handlePreferencesComplete = (preferences: UserPreferences) => {
    setSession(prev => ({
      ...prev,
      preferences,
      currentStep: 4,
    }));
  };

  const handleReset = () => {
    sessionStorage.clear();
    setSession(createInitialSession());
  };

  const handleEditStep = (step: number) => {
    setSession(prev => ({ ...prev, currentStep: step }));
  };

  if (!mounted) {
    return null; // Avoid hydration mismatch
  }

  if (session.currentStep === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-blue-900/20">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
              Wanderly
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-2">
              Your AI-powered travel companion
            </p>
            <p className="text-gray-500 dark:text-gray-400">
              Get personalized itineraries tailored just for you ✨
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 animate-slide-up">
            <DestinationStep
              onComplete={handleDestinationComplete}
              initialValue={session.destination}
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-blue-900/20">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Wanderly
          </h1>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            Reset Trip
          </Button>
        </div>

        <div className="max-w-4xl mx-auto">
          <ProgressBar currentStep={session.currentStep} totalSteps={6} />
          
          <SessionSummary session={session} onEdit={handleEditStep} />

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl p-8">
            {session.currentStep === 1 && session.destination && (
              <DateStep
                destination={session.destination}
                onComplete={handleDateComplete}
                initialValue={session.chosenDates}
              />
            )}

            {session.currentStep === 2 && (
              <BudgetStep
                onComplete={handleBudgetComplete}
                initialValue={session.budgetMode}
              />
            )}

            {session.currentStep === 3 && (
              <PreferencesStep
                onComplete={handlePreferencesComplete}
                initialValue={session.preferences}
              />
            )}

            {session.currentStep === 4 && (
              <ItineraryStep session={session} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
