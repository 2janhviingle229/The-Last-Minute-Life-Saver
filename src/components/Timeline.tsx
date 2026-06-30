import React from 'react';
import { CalendarRange, Sparkles, AlertCircle, RefreshCw, Coffee, Clock, ShieldCheck, HelpCircle } from 'lucide-react';
import { ScheduleItem } from '../types.js';

interface TimelineProps {
  schedule: ScheduleItem[];
  onGenerateSchedule: () => void;
  onSelectTask: (id: string) => void;
  isGeneratingSchedule: boolean;
}

export default function Timeline({
  schedule,
  onGenerateSchedule,
  onSelectTask,
  isGeneratingSchedule
}: TimelineProps) {

  // Helper to determine active slot based on current time
  const isCurrentSlot = (timeSlot: string) => {
    try {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const [startStr, endStr] = timeSlot.split(' - ');
      const [startH, startM] = startStr.split(':').map(Number);
      const [endH, endM] = endStr.split(':').map(Number);

      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    } catch (e) {
      return false;
    }
  };

  const getEnergyColor = (energy: 'high' | 'medium' | 'low') => {
    switch (energy) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-teal-50 text-teal-700 border-teal-200';
    }
  };

  const getTypeStyle = (type: string, isCurrent: boolean) => {
    const activeBorder = isCurrent ? 'ring-2 ring-red-500 shadow-md scale-[1.02]' : '';
    switch (type) {
      case 'task':
        return `bg-white border-l-4 border-l-red-500 border-gray-200 text-gray-800 ${activeBorder}`;
      case 'calendar_event':
        return `bg-indigo-50/50 border-l-4 border-l-indigo-500 border-indigo-200 text-indigo-900 ${activeBorder}`;
      case 'break':
        return `bg-emerald-50/30 border-l-4 border-l-emerald-400 border-emerald-100 text-emerald-800 border-dashed ${activeBorder}`;
      default:
        return `bg-gray-50 border-l-4 border-l-gray-400 border-gray-200 text-gray-600 ${activeBorder}`;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full" id="timeline-container">
      {/* Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <CalendarRange className="h-4 w-4 text-emerald-600" />
          <h3 className="font-sans font-bold text-sm text-gray-800">Dynamic AI Agenda</h3>
        </div>

        <button
          onClick={onGenerateSchedule}
          disabled={isGeneratingSchedule}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-[10px] font-semibold flex items-center space-x-1 transition-all shadow-xs hover:shadow-sm cursor-pointer disabled:bg-gray-300"
          id="btn-recalibrate-schedule"
        >
          {isGeneratingSchedule ? (
            <RefreshCw className="h-3 w-3 animate-spin" />
          ) : (
            <>
              <RefreshCw className="h-3 w-3" />
              <span>Recalibrate</span>
            </>
          )}
        </button>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-3 overflow-y-auto flex-1 max-h-[460px]">
        {schedule.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-xs">
            Agenda empty. Tap **Recalibrate** to trigger the AI scheduler to build today's timeline around your deadlines and calendar events!
          </div>
        ) : (
          <div className="relative border-l border-gray-100 pl-4 space-y-4">
            {schedule.map(item => {
              const isCurrent = isCurrentSlot(item.timeSlot);
              const isTaskType = item.type === 'task';

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (isTaskType && item.taskId) {
                      onSelectTask(item.taskId);
                    }
                  }}
                  className={`relative p-3 rounded-xl border transition-all duration-200 ${
                    isTaskType ? 'cursor-pointer hover:shadow-xs' : ''
                  } ${getTypeStyle(item.type, isCurrent)}`}
                  id={`timeline-item-${item.id}`}
                >
                  {/* Timeline dot */}
                  <span className={`absolute -left-[21.5px] top-4.5 h-3.5 w-3.5 rounded-full border-2 bg-white flex items-center justify-center ${
                    isCurrent ? 'border-red-500 scale-125' : 'border-gray-200'
                  }`}>
                    {isCurrent && <span className="h-1.5 w-1.5 bg-red-500 rounded-full animate-ping" />}
                  </span>

                  {/* Time slot */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span className="flex items-center space-x-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className={isCurrent ? 'text-red-500 font-bold' : ''}>
                        {item.timeSlot} {isCurrent && '(NOW)'}
                      </span>
                    </span>
                    
                    {/* Energy match Badge */}
                    <span className={`px-1.5 py-0.2 rounded-full border font-sans text-[8px] font-medium tracking-wide uppercase ${getEnergyColor(item.energyRequired)}`}>
                      {item.energyRequired} energy
                    </span>
                  </div>

                  {/* Activity Name */}
                  <h4 className="text-xs font-semibold mt-1.5 flex items-center gap-1.5">
                    {item.type === 'break' && <Coffee className="h-3.5 w-3.5 text-emerald-500" />}
                    {item.type === 'buffer' && <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />}
                    <span>{item.activity}</span>
                  </h4>

                  {/* Help notice for actionable items */}
                  {isTaskType && (
                    <div className="mt-1.5 flex items-center space-x-1 text-[9px] text-red-600 font-medium font-sans">
                      <span>⚡ Actionable: Click block to load sandbox</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
