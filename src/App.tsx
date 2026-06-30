import React, { useState, useEffect } from 'react';
import { Database, HelpCircle, ShieldCheck, RefreshCw, Sparkles, Layers, Sliders } from 'lucide-react';
import Header from './components/Header.js';
import TaskForm from './components/TaskForm.js';
import TaskList from './components/TaskList.js';
import ActionPlanViewer from './components/ActionPlanViewer.js';
import Timeline from './components/Timeline.js';
import CalendarSync from './components/CalendarSync.js';
import ArchitecturePanel from './components/ArchitecturePanel.js';
import { Task, CalendarEvent, ScheduleItem, UserProfile, TaskStatus } from './types.js';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>({
    name: "Jane Doe",
    role: "student",
    focusHoursStart: "09:00",
    focusHoursEnd: "18:00",
    energyPattern: "night_owl"
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [generatingPlanTaskId, setGeneratingPlanTaskId] = useState<string | null>(null);
  const [isGeneratingSchedule, setIsGeneratingSchedule] = useState(false);
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load state from backend on mount
  useEffect(() => {
    fetchInitialState();
  }, []);

  const fetchInitialState = async () => {
    try {
      // Check status
      const statusRes = await fetch('/api/status');
      const statusData = await statusRes.json();
      setApiKeyConfigured(statusData.apiKeyConfigured);

      // Fetch DB
      const dbRes = await fetch('/api/db');
      const dbData = await dbRes.json();

      setProfile(dbData.profile);
      setTasks(dbData.tasks);
      setCalendar(dbData.calendar);
      setSchedule(dbData.schedule);

      if (dbData.tasks.length > 0) {
        setActiveTaskId(dbData.tasks[0].id);
      }
    } catch (error) {
      console.error("Failed to load initial backend state:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (newProfile: UserProfile) => {
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfile)
      });
      const data = await res.json();
      setProfile(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTask = async (taskFields: Omit<Task, 'id' | 'createdAt' | 'subtasks' | 'aiPlan'>) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskFields)
      });
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
      setActiveTaskId(newTask.id); // set newly created task as active
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
      if (activeTaskId === id) {
        setActiveTaskId(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/subtasks/${subtaskId}/toggle`, { method: 'POST' });
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleStatus = async (taskId: string, status: TaskStatus) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
    } catch (e) {
      console.error(e);
    }
  };

  const handleGeneratePlan = async (taskId: string, contextText: string) => {
    setGeneratingPlanTaskId(taskId);
    try {
      const res = await fetch('/api/generate-action-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, userText: contextText })
      });
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
      setActiveTaskId(taskId);
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingPlanTaskId(null);
    }
  };

  const handleGenerateSchedule = async () => {
    setIsGeneratingSchedule(true);
    try {
      const res = await fetch('/api/generate-schedule', { method: 'POST' });
      const newSchedule = await res.json();
      if (newSchedule.error) {
        alert(newSchedule.error);
        return;
      }
      setSchedule(newSchedule);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingSchedule(false);
    }
  };

  const handleAddCalendarEvent = async (eventFields: Omit<CalendarEvent, 'id' | 'isSimulated'>) => {
    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventFields)
      });
      const newEvent = await res.json();
      setCalendar(prev => [...prev, newEvent]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCalendarEvent = async (id: string) => {
    try {
      await fetch(`/api/calendar/${id}`, { method: 'DELETE' });
      setCalendar(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm("Are you sure you want to restore the default state of your Tasks, Calendar, and Schedule?")) return;
    try {
      const res = await fetch('/api/db/reset', { method: 'POST' });
      const data = await res.json();
      setProfile(data.state.profile);
      setTasks(data.state.tasks);
      setCalendar(data.state.calendar);
      setSchedule(data.state.schedule);
      if (data.state.tasks.length > 0) {
        setActiveTaskId(data.state.tasks[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const activeTask = tasks.find(t => t.id === activeTaskId) || null;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin h-8 w-8 border-4 border-red-500 border-t-transparent rounded-full" />
          <p className="text-gray-500 text-xs font-mono animate-pulse">
            Establishing local sandbox secure connection...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 text-gray-800 flex flex-col font-sans" id="app-root">
      {/* Outer wrapper max width */}
      <div className="w-full max-w-7xl mx-auto flex flex-col space-y-6">
        {/* Header (Branding, clock, profile) */}
        <Header 
          profile={profile} 
          onUpdateProfile={handleUpdateProfile} 
          apiKeyConfigured={apiKeyConfigured} 
        />

        {/* Dynamic Multi-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Column 1: Task Registry & List (Col span: 4) */}
          <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
            <TaskForm onAddTask={handleAddTask} />
            <TaskList
              tasks={tasks}
              activeTaskId={activeTaskId}
              onSelectTask={setActiveTaskId}
              onDeleteTask={handleDeleteTask}
              onToggleSubtask={handleToggleSubtask}
              onToggleStatus={handleToggleStatus}
              onGeneratePlan={handleGeneratePlan}
              generatingPlanTaskId={generatingPlanTaskId}
            />
          </div>

          {/* Column 2: Sandbox Workspace (Col span: 4) */}
          <div className="lg:col-span-4 flex flex-col h-full">
            <ActionPlanViewer task={activeTask} />
          </div>

          {/* Column 3: Schedule, Commitments & Specifications (Col span: 4) */}
          <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
            <Timeline
              schedule={schedule}
              onGenerateSchedule={handleGenerateSchedule}
              onSelectTask={setActiveTaskId}
              isGeneratingSchedule={isGeneratingSchedule}
            />
            <CalendarSync
              events={calendar}
              onAddEvent={handleAddCalendarEvent}
              onDeleteEvent={handleDeleteCalendarEvent}
            />
            <ArchitecturePanel />
          </div>

        </div>

        {/* Footer controls */}
        <footer className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4" id="footer">
          <p className="font-mono text-[10px]">
            &copy; 2026 The Last-Minute Life Saver MVP. Made for Students, Entrepreneurs & Professionals.
          </p>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetDatabase}
              className="text-gray-400 hover:text-red-500 font-medium transition-colors flex items-center space-x-1 cursor-pointer"
              id="btn-reset-db"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Sandbox DB</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
