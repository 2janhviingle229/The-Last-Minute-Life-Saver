import React, { useState } from 'react';
import { CheckSquare, Square, Trash2, ShieldAlert, Sparkles, AlertCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Task, TaskStatus } from '../types.js';

interface TaskListProps {
  tasks: Task[];
  activeTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onToggleStatus: (taskId: string, status: TaskStatus) => void;
  onGeneratePlan: (taskId: string, contextText: string) => void;
  generatingPlanTaskId: string | null;
}

export default function TaskList({
  tasks,
  activeTaskId,
  onSelectTask,
  onDeleteTask,
  onToggleSubtask,
  onToggleStatus,
  onGeneratePlan,
  generatingPlanTaskId
}: TaskListProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [contextInput, setContextInput] = useState<{ [key: string]: string }>({});

  const handleContextChange = (taskId: string, val: string) => {
    setContextInput(prev => ({ ...prev, [taskId]: val }));
  };

  const getUrgencyBadge = (u: string) => {
    switch (u) {
      case 'critical':
        return <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded border border-red-200">CRITICAL</span>;
      case 'high':
        return <span className="text-[9px] bg-amber-100 text-amber-700 font-semibold px-1.5 py-0.5 rounded border border-amber-200">HIGH</span>;
      case 'medium':
        return <span className="text-[9px] bg-yellow-100 text-yellow-700 font-medium px-1.5 py-0.5 rounded border border-yellow-200">MEDIUM</span>;
      default:
        return <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded border border-green-200">LOW</span>;
    }
  };

  const getDeadlineText = (isoStr: string) => {
    const d = new Date(isoStr);
    const diff = d.getTime() - Date.now();
    const hoursLeft = Math.floor(diff / (1000 * 60 * 60));

    if (diff < 0) {
      return <span className="text-red-600 font-semibold">Overdue!</span>;
    }

    if (hoursLeft === 0) {
      const minsLeft = Math.floor(diff / (1000 * 60));
      return <span className="text-red-500 font-bold animate-pulse">{minsLeft} mins left!</span>;
    }

    if (hoursLeft < 24) {
      return <span className="text-orange-500 font-bold">{hoursLeft}h left</span>;
    }

    const daysLeft = Math.floor(hoursLeft / 24);
    return <span className="text-slate-500">{daysLeft} days left</span>;
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pending') return t.status !== 'completed';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full" id="task-list-container">
      {/* List Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <ShieldAlert className="h-4 w-4 text-red-500" />
          <h3 className="font-sans font-bold text-sm text-gray-800">Deadlines Desk</h3>
        </div>
        
        {/* Toggle Filter */}
        <div className="flex bg-gray-200/60 p-0.5 rounded-lg border border-gray-200 text-[10px]">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 rounded-md transition-all cursor-pointer ${filter === 'all' ? 'bg-white text-gray-800 font-medium shadow-xs' : 'text-gray-500'}`}
            id="filter-all"
          >
            All ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-2 py-1 rounded-md transition-all cursor-pointer ${filter === 'pending' ? 'bg-white text-gray-800 font-medium shadow-xs' : 'text-gray-500'}`}
            id="filter-pending"
          >
            Active ({tasks.filter(t => t.status !== 'completed').length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-2 py-1 rounded-md transition-all cursor-pointer ${filter === 'completed' ? 'bg-white text-gray-800 font-medium shadow-xs' : 'text-gray-500'}`}
            id="filter-completed"
          >
            Done ({tasks.filter(t => t.status === 'completed').length})
          </button>
        </div>
      </div>

      {/* Task Rows */}
      <div className="p-3 divide-y divide-gray-100 overflow-y-auto flex-1 max-h-[480px]">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-xs">
            No deadlines mapped. Add a task to start saving your schedule!
          </div>
        ) : (
          filteredTasks.map(task => {
            const isActive = task.id === activeTaskId;
            const completedCount = task.subtasks.filter(s => s.completed).length;
            const totalCount = task.subtasks.length;
            const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
            const isGenerating = generatingPlanTaskId === task.id;

            return (
              <div
                key={task.id}
                className={`py-3 px-2 rounded-lg transition-all cursor-pointer flex flex-col ${
                  isActive 
                    ? 'bg-red-50/40 border border-red-200/50 shadow-inner' 
                    : 'hover:bg-gray-50/50 border border-transparent'
                }`}
                onClick={() => onSelectTask(task.id)}
                id={`task-item-${task.id}`}
              >
                {/* Row Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStatus(task.id, task.status === 'completed' ? 'pending' : 'completed');
                      }}
                      className="mt-0.5 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                      id={`btn-toggle-status-${task.id}`}
                    >
                      {task.status === 'completed' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <div className="h-4 w-4 border border-gray-300 rounded-md hover:border-red-500" />
                      )}
                    </button>
                    <div>
                      <h4 className={`text-xs font-semibold ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                        {task.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{task.description}</p>
                    </div>
                  </div>
                  
                  {/* Delete & Selection Link */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTask(task.id);
                      }}
                      className="p-1 text-gray-300 hover:text-red-500 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
                      title="Delete task"
                      id={`btn-delete-task-${task.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    <ArrowUpRight className={`h-3.5 w-3.5 ${isActive ? 'text-red-500' : 'text-gray-300'}`} />
                  </div>
                </div>

                {/* Badges bar */}
                <div className="flex items-center justify-between mt-2.5 text-[10px]">
                  <div className="flex items-center space-x-1.5">
                    {getUrgencyBadge(task.urgency)}
                    <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium border border-slate-200">
                      {task.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-500 font-mono text-[9px]">
                    <AlertCircle className="h-3 w-3" />
                    <span>{getDeadlineText(task.deadline)}</span>
                  </div>
                </div>

                {/* Subtasks summary progress */}
                {totalCount > 0 && (
                  <div className="mt-3">
                    <div className="flex justify-between items-center text-[9px] text-gray-500 mb-1 font-mono">
                      <span>Breakdown Checklist</span>
                      <span>{completedCount}/{totalCount} ({percent}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1">
                      <div
                        className="bg-red-500 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* If AI Plan does not exist and task is not completed, show Generate button */}
                {!task.aiPlan && task.status !== 'completed' && (
                  <div className="mt-3 bg-red-50/20 border border-red-100/50 p-2.5 rounded-lg flex flex-col space-y-2">
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      This goal is vague and lacks milestones. Power up the AI Companion to break it down.
                    </p>
                    <div className="flex space-x-1.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        placeholder="e.g. Due tomorrow morning, have not started..."
                        value={contextInput[task.id] || ''}
                        onChange={e => handleContextChange(task.id, e.target.value)}
                        className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-gray-700 placeholder-gray-400 focus:outline-none focus:border-red-500"
                        id={`input-plan-context-${task.id}`}
                      />
                      <button
                        onClick={() => onGeneratePlan(task.id, contextInput[task.id] || '')}
                        disabled={isGenerating}
                        className="bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded text-[10px] font-semibold flex items-center space-x-1 transition-colors shadow-xs hover:shadow-md cursor-pointer disabled:bg-gray-400"
                        id={`btn-generate-plan-${task.id}`}
                      >
                        {isGenerating ? (
                          <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 animate-pulse" />
                            <span>Plan</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Expand checklist inside rows if active and has subtasks */}
                {isActive && totalCount > 0 && (
                  <div className="mt-3 border-t border-gray-100/80 pt-2 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                    {task.subtasks.map(sub => (
                      <div
                        key={sub.id}
                        className="flex items-center space-x-1.5 text-[11px] text-gray-600 hover:text-gray-800 cursor-pointer"
                        onClick={() => onToggleSubtask(task.id, sub.id)}
                        id={`subtask-item-${sub.id}`}
                      >
                        {sub.completed ? (
                          <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Square className="h-3.5 w-3.5 text-gray-400" />
                        )}
                        <span className={sub.completed ? 'line-through text-gray-400' : ''}>
                          {sub.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
