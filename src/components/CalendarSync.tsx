import React, { useState } from 'react';
import { Calendar, Plus, Trash2, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { CalendarEvent } from '../types.js';

interface CalendarSyncProps {
  events: CalendarEvent[];
  onAddEvent: (event: Omit<CalendarEvent, 'id' | 'isSimulated'>) => void;
  onDeleteEvent: (id: string) => void;
}

export default function CalendarSync({ events, onAddEvent, onDeleteEvent }: CalendarSyncProps) {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !start || !end) return;

    onAddEvent({
      title: title.trim(),
      start,
      end
    });

    setTitle('');
    setStart('');
    setEnd('');
    setIsOpen(false);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full" id="calendar-sync-container">
      {/* Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <Calendar className="h-4 w-4 text-indigo-600" />
          <h3 className="font-sans font-bold text-sm text-gray-800">Synced Schedules</h3>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-indigo-600 hover:text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
          id="btn-add-commitment-toggle"
        >
          <Plus className="h-3 w-3" />
          <span>Add Block</span>
        </button>
      </div>

      <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[220px]">
        {/* Helper tag */}
        <p className="text-[10px] text-gray-400 leading-relaxed mb-1">
          Simulating real-time Google / Outlook Calendar feeds. Locked slots are preserved; AI schedules task focus blocks in between.
        </p>

        {/* Commitment Add Form */}
        {isOpen && (
          <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-100 p-3 rounded-lg space-y-2 mb-3" id="commitment-form">
            <div className="space-y-1">
              <label className="block text-[9px] uppercase font-mono tracking-wide text-slate-500">Commitment / Event Title</label>
              <input
                type="text"
                placeholder="e.g. Intro to Chem Recitation"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded px-2.5 py-1 text-xs text-gray-800 focus:outline-none focus:border-indigo-500"
                required
                id="commitment-title-input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-wide text-slate-500">Start Time</label>
                <input
                  type="text"
                  placeholder="e.g. 10:00"
                  value={start}
                  onChange={e => setStart(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs text-center text-gray-800 focus:outline-none focus:border-indigo-500"
                  required
                  id="commitment-start-input"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-wide text-slate-500">End Time</label>
                <input
                  type="text"
                  placeholder="e.g. 11:30"
                  value={end}
                  onChange={e => setEnd(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs text-center text-gray-800 focus:outline-none focus:border-indigo-500"
                  required
                  id="commitment-end-input"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:bg-gray-100 px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                id="btn-cancel-commitment"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded text-[10px] font-bold cursor-pointer"
                id="btn-save-commitment"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {/* Sync Feed List */}
        <div className="space-y-1.5">
          {events.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-xs">
              No calendar commitments synced. Add some to test agenda collision!
            </div>
          ) : (
            events.map(evt => (
              <div
                key={evt.id}
                className="flex items-center justify-between p-2 bg-indigo-50/20 border border-indigo-100/50 rounded-lg text-xs"
                id={`commitment-item-${evt.id}`}
              >
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                  <div>
                    <h5 className="font-semibold text-gray-800">{evt.title}</h5>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {evt.start} - {evt.end}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteEvent(evt.id)}
                  className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                  title="Remove synchronized commitment"
                  id={`btn-delete-commitment-${evt.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
