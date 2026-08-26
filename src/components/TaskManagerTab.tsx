import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  Filter,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskItem, PriorityType, AssistantConfig } from '../types';

interface TaskManagerTabProps {
  tasks: TaskItem[];
  onAddTask: (title: string, priority: PriorityType, dueDate?: string, category?: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onPlaySpeech: (text: string, id: string) => void;
  config: AssistantConfig;
}

export const TaskManagerTab: React.FC<TaskManagerTabProps> = ({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
  onPlaySpeech,
  config,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [priority, setPriority] = useState<PriorityType>('medium');
  const [category, setCategory] = useState('Personal Work');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [dueDate, setDueDate] = useState('');

  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(newTitle.trim(), priority, dueDate, category);
    setNewTitle('');
    setDueDate('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleVoiceBriefing = () => {
    const pending = tasks.filter((t) => !t.completed);
    if (pending.length === 0) {
      onPlaySpeech('Shabash! Aapke sabhi tasks complete ho chuke hain.', 'task-briefing');
      return;
    }

    const highPriority = pending.filter((t) => t.priority === 'high');
    let speech = `Aapke pass kul ${pending.length} pending kaam hain. `;
    if (highPriority.length > 0) {
      speech += `Sabse zaroori kaam hai: ${highPriority.map((t) => t.title).join(', ')}. `;
    } else {
      speech += `Pehle kaam se shuru karein: ${pending[0].title}. `;
    }
    speech += `Dheere dheere focus ke saath complete karein.`;
    onPlaySpeech(speech, 'task-briefing');
  };

  return (
    <div className="space-y-6">
      {/* Overview & Progress Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 inline-block mb-2">
              Work & Productivity Planner
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              पर्सनल वर्क व कार्य सूची (My Work Tasks)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              अपने व्यक्तिगत काम और सहायक द्वारा सुझाए गए एक्शन स्टेप्स को यहाँ ट्रैक करें।
            </p>
          </div>

          <button
            onClick={handleVoiceBriefing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-cyan-300 border border-cyan-500/30 text-xs font-semibold shadow-sm transition"
          >
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <span>टास्क ब्रीफिंग सुनें (Voice Briefing)</span>
          </button>
        </div>

        {/* Progress Bar */}
        {tasks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-800">
            <div className="flex justify-between text-xs text-slate-400 font-medium mb-1.5">
              <span>प्रगति: {completedCount} of {tasks.length} कार्य पूर्ण</span>
              <span className="text-cyan-400 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Task Creation Form */}
      <form onSubmit={handleCreate} className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="नया काम या टास्क जोड़ें (उदा. कल सुबह 10 बजे रिपोर्ट तैयार करना)..."
            className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
          />

          <div className="flex gap-2">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityType)}
              className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none"
            >
              <option value="high">High 🔴</option>
              <option value="medium">Medium 🟡</option>
              <option value="low">Low 🟢</option>
            </select>

            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>
      </form>

      {/* Filter Tabs & Task List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({tasks.length})
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                filter === 'active' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pending ({activeCount})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                filter === 'completed' ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Done ({completedCount})
            </button>
          </div>

          {completedCount > 0 && (
            <button
              onClick={onClearCompleted}
              className="text-xs text-slate-400 hover:text-rose-400 transition"
            >
              Clear Completed
            </button>
          )}
        </div>

        {/* Task Items */}
        <div className="space-y-2">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-10 rounded-2xl bg-slate-900/40 border border-slate-800/60 text-slate-500 text-xs">
              कोई कार्य नहीं मिला। ऊपर नया टास्क जोड़ें या वॉयस चैट से एक्शन प्लान बनाएं।
            </div>
          ) : (
            <AnimatePresence>
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                    task.completed
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="text-slate-400 hover:text-cyan-400 transition shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-500 hover:text-cyan-400" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium leading-snug truncate ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                        <span>{task.category}</span>
                        <span>•</span>
                        <span>{task.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Priority badge */}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        task.priority === 'high'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : task.priority === 'medium'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {task.priority.toUpperCase()}
                    </span>

                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};
