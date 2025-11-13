import React, { useState } from 'react';
import { Item, Task } from '../types';
import TaskItem from './TaskItem';

interface TaskListProps {
  title: string;
  subtitle: string;
  items: Item[];
  isRecurring: boolean;
  onAddItem: (text: string, repeatDays?: number) => void;
  onToggleItem?: (id: string) => void;
  onDeleteItem?: (id: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ title, subtitle, items, isRecurring, onAddItem, onToggleItem, onDeleteItem }) => {
  const [newItemText, setNewItemText] = useState('');
  const [repeatDays, setRepeatDays] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemText.trim()) {
      onAddItem(newItemText.trim(), isRecurring ? repeatDays : undefined);
      setNewItemText('');
      setRepeatDays(3);
    }
  };
  
  const sortedItems = [...items].sort((a, b) => {
    if (isRecurring && (a as Task).dueDate && (b as Task).dueDate) {
      return new Date((a as Task).dueDate).getTime() - new Date((b as Task).dueDate).getTime();
    }
    return 0;
  });

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      <p className="text-sm text-slate-500 mb-4">{subtitle}</p>
      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
        {sortedItems.length > 0 ? (
          <ul className="space-y-3">
            {sortedItems.map(item => (
              <TaskItem
                key={item.id}
                item={item}
                onToggle={isRecurring ? onToggleItem : onDeleteItem}
              />
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-400 italic">All done!</p>
          </div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="mt-6">
        <div className="flex gap-2">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder={isRecurring ? "New recurring task..." : "Add new..."}
              className="flex-grow w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              aria-label="New item text"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors disabled:bg-slate-300"
              disabled={!newItemText.trim()}
            >
              Add
            </button>
        </div>
        {isRecurring && (
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-600">
                <label htmlFor="repeat-days">Repeat every</label>
                <input
                    type="number"
                    id="repeat-days"
                    value={repeatDays}
                    onChange={(e) => setRepeatDays(parseInt(e.target.value, 10) || 1)}
                    min="1"
                    className="w-16 px-2 py-2 bg-slate-100 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    aria-label="Repeat every N days"
                />
                <span>days</span>
            </div>
        )}
      </form>
    </div>
  );
};

export default TaskList;
