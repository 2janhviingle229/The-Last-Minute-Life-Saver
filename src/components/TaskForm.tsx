import React, { useState } from 'react';
import { Plus, Mic, MicOff, Calendar, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Task, UrgencyLevel, ImportanceLevel } from '../types.js';

interface TaskFormProps {
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'aiPlan'>) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [importance, setImportance] = useState<ImportanceLevel>('medium');
  const [category, setCategory] = useState('Study');
  
  // Voice state
  const [isListening, setIsListening] = useState(false);
  const [voiceSupport, setVoiceSupport] = useState(true);
  const [voiceHint, setVoiceHint] = useState('');

  React.useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupport(false);
    }
  }, []);

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceHint("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceHint("Listening... Speak now.");
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
          setVoiceHint("Microphone permission denied. Enable mic in address bar.");
        } else {
          setVoiceHint(`Error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          if (!title) {
            setTitle(transcript);
            setVoiceHint("Transcribed into Title!");
          } else {
            setDescription(prev => prev ? `${prev} ${transcript}` : transcript);
            setVoiceHint("Transcribed into Description!");
          }
        }
      };

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    onAddTask({
      title: title.trim(),
      description: description.trim(),
      deadline: new Date(deadline).toISOString(),
      urgency,
      importance,
      category,
      status: 'pending'
    });

    setTitle('');
    setDescription('');
    setDeadline('');
    setUrgency('medium');
    setImportance('medium');
    setVoiceHint('');
  };

  // Helper to set a fast deadline (e.g. "+4 hours", "+1 day")
  const setFastDeadline = (hours: number) => {
    const d = new Date(Date.now() + hours * 60 * 60 * 1000);
    // local format for datetime-local input: YYYY-MM-DDTHH:MM
    const offset = d.getTimezoneOffset();
    const localTime = new Date(d.getTime() - offset * 60 * 1000);
    setDeadline(localTime.toISOString().slice(0, 16));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm" id="task-form-container">
      <h3 className="font-sans font-bold text-sm text-gray-800 mb-3 flex items-center space-x-1.5">
        <span className="bg-red-100 text-red-600 p-1 rounded-md text-[11px]">Proactive</span>
        <span>Register Impending Deadline</span>
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3" id="task-form">
        {/* Title & Speech Input */}
        <div>
          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1">
            Goal / Task Name
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="e.g. Finish Chemistry Lab Report"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-10 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-red-500 transition-colors"
              required
              id="task-title-input"
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`absolute right-1.5 p-1.5 rounded-md transition-colors cursor-pointer ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
              }`}
              title="Dictate via microphone"
              id="btn-voice-input"
            >
              {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </button>
          </div>
          {voiceHint && (
            <p className={`text-[10px] mt-1 font-mono ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>
              {voiceHint}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1">
            Additional Context or Raw Mess (Optional)
          </label>
          <textarea
            placeholder="e.g. I haven't started yet and I don't know where the grading rubric is. Due tomorrow."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-800 focus:outline-none focus:border-red-500 transition-colors h-14 resize-none"
            id="task-desc-input"
          />
        </div>

        {/* Deadline Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1 flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>Hard Deadline</span>
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-red-500 transition-colors"
              required
              id="task-deadline-input"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1 flex items-center space-x-1">
              <ShieldCheck className="h-3 w-3" />
              <span>Quick Deadlines</span>
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setFastDeadline(4)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 rounded-md py-1.5 text-[10px] font-medium transition-colors cursor-pointer"
                id="btn-fast-4h"
              >
                +4 Hours
              </button>
              <button
                type="button"
                onClick={() => setFastDeadline(12)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 rounded-md py-1.5 text-[10px] font-medium transition-colors cursor-pointer"
                id="btn-fast-12h"
              >
                +12 Hours
              </button>
              <button
                type="button"
                onClick={() => setFastDeadline(24)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 rounded-md py-1.5 text-[10px] font-medium transition-colors cursor-pointer"
                id="btn-fast-24h"
              >
                +1 Day
              </button>
            </div>
          </div>
        </div>

        {/* Urgency & Importance & Category */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={e => setUrgency(e.target.value as UrgencyLevel)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-red-500 transition-colors"
              id="task-urgency-select"
            >
              <option value="critical">🚨 Critical</option>
              <option value="high">🟠 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1">
              Importance
            </label>
            <select
              value={importance}
              onChange={e => setImportance(e.target.value as ImportanceLevel)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-red-500 transition-colors"
              id="task-importance-select"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-red-500 transition-colors"
              id="task-category-select"
            >
              <option value="Study">Study</option>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold text-xs py-2 rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
          id="btn-add-task-submit"
        >
          <Plus className="h-4 w-4" />
          <span>Save Task & Queue AI</span>
        </button>
      </form>
    </div>
  );
}
