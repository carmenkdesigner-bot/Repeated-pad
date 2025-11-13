import React, { useState, useCallback } from 'react';
import { WeekendPlan } from '../types';
import { generateWeekendPlan } from '../services/geminiService';
import Spinner from './Spinner';

interface WeekendPlannerProps {
  friend: string;
  onNextFriend: () => void;
  onSavePlan: (plan: WeekendPlan) => void;
}

const generateGoogleCalendarUrl = (plan: WeekendPlan, date: Date): string => {
  const G_CAL_URL = 'https://www.google.com/calendar/render?action=TEMPLATE';
  const title = encodeURIComponent(plan.title);
  
  const startDate = new Date(date);
  startDate.setHours(10, 0, 0, 0); // Start at 10 AM
  const endDate = new Date(date);
  endDate.setHours(17, 0, 0, 0); // End at 5 PM

  const formatDate = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');
  const dates = `${formatDate(startDate)}/${formatDate(endDate)}`;

  const details = encodeURIComponent(
    `Friend: ${plan.friendSuggestion}\n\n` +
    `MORNING: ${plan.morningActivity.name}\n${plan.morningActivity.description}\n${plan.morningActivity.details || ''}\n\n` +
    `LUNCH: ${plan.lunchSpot.name}\n${plan.lunchSpot.description}\n${plan.lunchSpot.details || ''}\n\n` +
    `AFTERNOON: ${plan.afternoonActivity.name}\n${plan.afternoonActivity.description}\n${plan.afternoonActivity.details || ''}`
  );

  const location = encodeURIComponent('Toronto, ON, Canada');
  
  return `${G_CAL_URL}&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}

const ActivityCard: React.FC<{ icon: React.ReactElement; title: string; activity: WeekendPlan['morningActivity'] }> = ({ icon, title, activity }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-sky-100 text-sky-600">{icon}</div>
        <div>
            <h4 className="font-semibold text-slate-800">{title}</h4>
            <p className="font-bold text-sky-700">{activity.name}</p>
            <p className="text-sm text-slate-600 mt-1">{activity.description}</p>
            {activity.details && <p className="text-xs text-slate-500 mt-1 italic">{activity.details}</p>}
        </div>
    </div>
);


const WeekendPlanner: React.FC<WeekendPlannerProps> = ({ friend, onNextFriend, onSavePlan }) => {
  const [plan, setPlan] = useState<WeekendPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGeneratePlan = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setPlan(null);
    try {
      const generatedPlan = await generateWeekendPlan(friend);
      setPlan(generatedPlan);
      onNextFriend();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [friend, onNextFriend]);
  
  const getNextSaturday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
    const nextSaturday = new Date(today);
    nextSaturday.setDate(today.getDate() + (daysUntilSaturday === 0 ? 7 : daysUntilSaturday));
    return nextSaturday;
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">Weekend Planner</h2>
      <p className="text-sm text-slate-500 mb-4">AI-powered ideas for your family in Toronto</p>
      
      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg text-center">
        <p className="font-semibold">This Weekend's Friend</p>
        <p className="text-xl font-bold">{friend}</p>
      </div>

      <div className="flex-grow mt-6">
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Spinner />
            <p className="mt-4 text-slate-500">Generating your perfect weekend...</p>
          </div>
        )}
        {error && (
          <div className="flex items-center justify-center h-full text-center text-red-600 bg-red-50 p-4 rounded-lg">
            <p>{error}</p>
          </div>
        )}
        {plan && (
            <div className="space-y-6 animate-fade-in">
                <h3 className="text-xl font-bold text-center text-slate-700">{plan.title}</h3>
                <p className="text-center text-sm text-slate-600 bg-slate-100 p-3 rounded-md">{plan.friendSuggestion}</p>
                <ActivityCard icon={<SunIcon />} title="Morning" activity={plan.morningActivity} />
                <ActivityCard icon={<LunchIcon />} title="Lunch" activity={plan.lunchSpot} />
                <ActivityCard icon={<LeafIcon />} title="Afternoon" activity={plan.afternoonActivity} />
                 <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <button onClick={() => onSavePlan(plan)} className="flex-1 px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500">
                        Save to Calendar
                    </button>
                    <a 
                        href={generateGoogleCalendarUrl(plan, getNextSaturday())}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex-1 text-center px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                        Add to Google Calendar
                    </a>
                </div>
            </div>
        )}
      </div>

      <button
        onClick={handleGeneratePlan}
        disabled={isLoading}
        className="w-full mt-6 px-4 py-3 bg-amber-400 text-amber-900 font-bold rounded-lg hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-400 transition-colors disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? 'Thinking...' : 'Plan My Weekend!'}
        <SparkleIcon/>
      </button>
    </div>
  );
};


const SparkleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm6 0a1 1 0 011 1v1h1a1 1 0 010 2h-1v1a1 1 0 01-2 0V6h-1a1 1 0 010-2h1V3a1 1 0 011-1zM3.293 8.293a1 1 0 010 1.414L2 11l1.293-1.293a1 1 0 111.414 1.414L3.414 12l1.293 1.293a1 1 0 11-1.414 1.414L2 13l-1.293 1.293a1 1 0 01-1.414-1.414L.586 12 1.879 10.707a1 1 0 011.414-1.414zM10 8a1 1 0 011 1v1h1a1 1 0 010 2h-1v1a1 1 0 01-2 0v-1h-1a1 1 0 010-2h1V9a1 1 0 011-1zm5.293-.707a1 1 0 011.414 0L18 9l-1.293 1.293a1 1 0 11-1.414-1.414L16.586 8l-1.293-1.293a1 1 0 011.414-1.414L18 7l1.293-1.293a1 1 0 011.414 1.414L18.586 8z" clipRule="evenodd" /></svg>;
const SunIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.707.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm-.707 7.072l.707-.707a1 1 0 10-1.414-1.414l-.707.707a1 1 0 001.414 1.414zM3 11a1 1 0 100-2H2a1 1 0 100 2h1z" clipRule="evenodd" /></svg>;
const LunchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM2 12a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2z" /></svg>;
const LeafIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.146 3.146a.5.5 0 01.708 0l2.5 2.5a.5.5 0 010 .708l-10 10a.5.5 0 01-.708 0l-5-5a.5.5 0 010-.708l2.5-2.5a.5.5 0 01.708 0L10 10.793l5.146-5.147z" clipRule="evenodd" /></svg>;

export default WeekendPlanner;
