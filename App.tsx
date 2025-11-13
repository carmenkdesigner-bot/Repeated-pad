import React, { useState, useEffect, useCallback } from 'react';
import { Task, Note, WeekendPlan } from './types';
import { FRIENDS_LIST } from './constants';
import Header from './components/Header';
import TaskList from './components/TaskList';
import WeekendPlanner from './components/WeekendPlanner';
import Calendar from './components/Calendar';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [friendIndex, setFriendIndex] = useState<number>(0);
  const [savedPlans, setSavedPlans] = useState<Record<string, WeekendPlan>>({});
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('repeatpad-tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
      const savedNotes = localStorage.getItem('repeatpad-notes');
      if (savedNotes) {
        setNotes(JSON.parse(savedNotes));
      }
      const savedFriendIndex = localStorage.getItem('repeatpad-friendIndex');
      if (savedFriendIndex) {
        setFriendIndex(JSON.parse(savedFriendIndex));
      }
      const savedPlansData = localStorage.getItem('repeatpad-savedPlans');
      if (savedPlansData) {
        setSavedPlans(JSON.parse(savedPlansData));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('repeatpad-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('repeatpad-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('repeatpad-friendIndex', JSON.stringify(friendIndex));
  }, [friendIndex]);
  
  useEffect(() => {
    localStorage.setItem('repeatpad-savedPlans', JSON.stringify(savedPlans));
  }, [savedPlans]);

  const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  const handleAddTask = useCallback((text: string, repeatDays: number) => {
    const newTask: Task = {
      id: Date.now().toString(),
      text,
      isRecurring: true,
      dueDate: addDays(new Date(), repeatDays).toISOString().split('T')[0],
      lastCompleted: null,
      repeatDays: repeatDays,
    };
    setTasks(prevTasks => [...prevTasks, newTask]);
  }, []);

  const handleAddNote = useCallback((text: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      text,
      isRecurring: false,
    };
    setNotes(prevNotes => [...prevNotes, newNote]);
  }, []);
  
  const handleItemAdd = useCallback((text: string, repeatDays?: number) => {
    if (repeatDays && repeatDays > 0) {
      handleAddTask(text, repeatDays);
    } else {
      handleAddNote(text);
    }
  }, [handleAddTask, handleAddNote]);

  const handleToggleTask = useCallback((id: string) => {
    setTasks(prevTasks =>
      prevTasks.map(task => {
        if (task.id === id) {
          return {
            ...task,
            lastCompleted: new Date().toISOString().split('T')[0],
            dueDate: addDays(new Date(), task.repeatDays).toISOString().split('T')[0]
          };
        }
        return task;
      })
    );
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  }, []);
  
  const handleNextFriend = useCallback(() => {
    setFriendIndex(prevIndex => (prevIndex + 1) % FRIENDS_LIST.length);
  }, []);

  const handleSavePlan = useCallback((plan: WeekendPlan) => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
    const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
    const nextSaturday = addDays(today, daysUntilSaturday === 0 ? 7 : daysUntilSaturday); // Save for upcoming Sat
    const dateKey = nextSaturday.toISOString().split('T')[0]; // YYYY-MM-DD
    
    setSavedPlans(prev => ({...prev, [dateKey]: plan}));
    alert(`Plan saved for Saturday, ${nextSaturday.toLocaleDateString()}!`);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <Header />
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
            <TaskList
              title="Recurring Tasks"
              subtitle="Repeats after completion"
              items={tasks}
              onAddItem={handleItemAdd}
              onToggleItem={handleToggleTask}
              isRecurring={true}
            />
            <TaskList
              title="One-Time Notes"
              subtitle="Disappears after completion"
              items={notes}
              onAddItem={handleItemAdd}
              onDeleteItem={handleDeleteNote}
              isRecurring={false}
            />
          </div>
          <div className="lg:col-span-1 flex flex-col gap-8">
            <WeekendPlanner 
              friend={FRIENDS_LIST[friendIndex]}
              onNextFriend={handleNextFriend}
              onSavePlan={handleSavePlan}
            />
            <Calendar 
                currentDate={currentCalendarDate}
                onDateChange={setCurrentCalendarDate}
                savedPlans={savedPlans}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
