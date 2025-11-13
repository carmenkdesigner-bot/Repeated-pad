import React from 'react';
import { Item, Task } from '../types';

interface TaskItemProps {
  item: Item;
  onToggle?: (id: string) => void;
}

const isDue = (dueDate: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const due = new Date(dueDate);
    return due <= today;
}

const CheckboxIcon = ({ checked }: { checked: boolean }) => (
  <svg className={`h-6 w-6 transition-colors ${checked ? 'text-sky-500' : 'text-slate-300 group-hover:text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    {checked ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    )}
  </svg>
);


const TaskItem: React.FC<TaskItemProps> = ({ item, onToggle }) => {
  const handleToggle = () => {
    if (onToggle) {
      onToggle(item.id);
    }
  };

  const isRecurringTask = item.isRecurring;
  const taskDetails = isRecurringTask ? (item as Task) : null;
  const dueDate = taskDetails ? taskDetails.dueDate : null;
  const overdue = dueDate ? isDue(dueDate) : false;

  return (
    <li
      className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg group"
    >
      <button onClick={handleToggle} className="flex-shrink-0">
        <CheckboxIcon checked={false} />
      </button>
      <div className="flex-grow">
        <span className="text-slate-700">{item.text}</span>
        {isRecurringTask && dueDate && taskDetails && (
           <p className={`text-xs ${overdue ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
            Due: {new Date(dueDate).toLocaleDateString()}
            <span className="ml-2 text-slate-400 font-normal">(Every {taskDetails.repeatDays} days)</span>
          </p>
        )}
      </div>
    </li>
  );
};

export default TaskItem;
