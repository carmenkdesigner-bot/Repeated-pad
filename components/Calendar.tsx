import React, { useState, useEffect, useMemo } from 'react';
import { WeekendPlan } from '../types';
import { getHolidaysForMonth } from '../services/geminiService';
import Spinner from './Spinner';

interface CalendarProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  savedPlans: Record<string, WeekendPlan>;
}

const Calendar: React.FC<CalendarProps> = ({ currentDate, onDateChange, savedPlans }) => {
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const fetchHolidays = async () => {
      setIsLoading(true);
      try {
        const fetchedHolidays = await getHolidaysForMonth(year, month);
        setHolidays(fetchedHolidays);
      } catch (error) {
        console.error("Failed to fetch holidays:", error);
        setHolidays({});
      } finally {
        setIsLoading(false);
      }
    };
    fetchHolidays();
  }, [year, month]);

  const handlePrevMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };
  const handleNextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const firstDayOfMonth = useMemo(() => new Date(year, month, 1).getDay(), [year, month]);

  const calendarDays = useMemo(() => {
    const days: any[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ key: `empty-${i}`, empty: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateKey = date.toISOString().split('T')[0];
      days.push({
        key: dateKey,
        day,
        dateKey,
        isToday: date.toDateString() === new Date().toDateString(),
        holiday: holidays[dateKey],
        plan: savedPlans[dateKey],
      });
    }
    return days;
  }, [firstDayOfMonth, daysInMonth, year, month, holidays, savedPlans]);
  
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-800">
            {currentDate.toLocaleString('default', { month: 'long' })} {year}
        </h2>
        <div className="flex gap-1">
            <button onClick={handlePrevMonth} aria-label="Previous month" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
            </button>
            <button onClick={handleNextMonth} aria-label="Next month" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
            </button>
        </div>
      </div>
      {isLoading && <div className="flex justify-center p-4"><Spinner/></div>}
      <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
        {weekdays.map(day => <div key={day} className="font-semibold text-slate-400 text-xs">{day}</div>)}
        {calendarDays.map(d => {
          if (d.empty) return <div key={d.key}></div>;

          const baseClass = "h-8 w-8 flex items-center justify-center rounded-full transition-colors text-slate-700";
          const dayClass = d.isToday ? "bg-sky-500 text-white font-semibold" : "hover:bg-slate-100";

          return (
            <div key={d.key} className="flex flex-col items-center">
              <div className={`${baseClass} ${dayClass}`}>
                {d.day}
              </div>
              <div className="flex gap-1 h-2 mt-1">
                {d.plan && <div className="h-1.5 w-1.5 rounded-full bg-amber-400" title={d.plan.title}></div>}
                {d.holiday && <div className="h-1.5 w-1.5 rounded-full bg-green-400" title={d.holiday}></div>}
              </div>
            </div>
          )
        })}
      </div>
       <div className="mt-4 flex flex-col gap-2 text-xs text-slate-500 border-t pt-4">
        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-amber-400"></div> Weekend Plan</div>
        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-green-400"></div> Holiday</div>
      </div>
    </div>
  );
};

export default Calendar;
