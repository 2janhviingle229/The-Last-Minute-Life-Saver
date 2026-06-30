import React, { useState } from 'react';
import { Sparkles, Clock, User, Coffee, Moon, Sun, Sliders } from 'lucide-react';
import { UserProfile, UserRole, EnergyPattern } from '../types.js';

interface HeaderProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  apiKeyConfigured: boolean;
}

export default function Header({ profile, onUpdateProfile, apiKeyConfigured }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState<UserRole>(profile.role);
  const [energyPattern, setEnergyPattern] = useState<EnergyPattern>(profile.energyPattern);
  const [startHour, setStartHour] = useState(profile.focusHoursStart);
  const [endHour, setEndHour] = useState(profile.focusHoursEnd);

  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      role,
      energyPattern,
      focusHoursStart: startHour,
      focusHoursEnd: endHour
    });
    setIsOpen(false);
  };

  const getEnergyIcon = (p: EnergyPattern) => {
    switch (p) {
      case 'morning_person':
        return <Sun className="h-4 w-4 text-amber-500" />;
      case 'night_owl':
        return <Moon className="h-4 w-4 text-indigo-500" />;
      default:
        return <Coffee className="h-4 w-4 text-emerald-500" />;
    }
  };

  const formatEnergy = (p: EnergyPattern) => {
    return p.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatRole = (r: UserRole) => {
    return r.charAt(0).toUpperCase() + r.slice(1);
  };

  return (
    <header className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 relative overflow-hidden" id="header">
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Logo and Titles */}
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400 mt-1 shadow-inner">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-sans font-bold text-2xl tracking-tight text-white">The Last-Minute Life Saver</h1>
              <span className="font-mono text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                AI Active Copilot
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-1">
              Proactive deadline-scheduler & action breakdown companion. Breaks inertia, crafts drafts, schedules work.
            </p>
          </div>
        </div>

        {/* Info widgets and Profile Panel */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status badge */}
          <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono ${
            apiKeyConfigured 
              ? 'bg-slate-800/80 text-emerald-400 border-slate-700' 
              : 'bg-amber-950/40 text-amber-400 border-amber-900/50'
          }`}>
            <span className={`h-2 w-2 rounded-full ${apiKeyConfigured ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
            <span>{apiKeyConfigured ? 'Gemini 3.5 Live' : 'Demo Mode (No API Key)'}</span>
          </div>

          {/* Time widget */}
          <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-300">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>

          {/* User Profile Widget */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-2 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 transition-all cursor-pointer"
            id="btn-profile-toggle"
          >
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>{profile.name} ({formatRole(profile.role)})</span>
            {getEnergyIcon(profile.energyPattern)}
          </button>
        </div>
      </div>

      {/* Expanded Profile Edit Form */}
      {isOpen && (
        <div className="mt-5 pt-5 border-t border-slate-800/60 animate-in fade-in slide-in-from-top-3 duration-200">
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-950/40 p-4 rounded-xl border border-slate-800" id="profile-form">
            <div className="space-y-1">
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                required
                id="profile-name-input"
              />
            </div>
            
            <div className="space-y-1">
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">Your Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value as UserRole)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                id="profile-role-select"
              >
                <option value="student">Student</option>
                <option value="professional">Professional</option>
                <option value="entrepreneur">Entrepreneur</option>
                <option value="other">Other / Freelancer</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">Circadian energy</label>
              <select
                value={energyPattern}
                onChange={e => setEnergyPattern(e.target.value as EnergyPattern)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                id="profile-energy-select"
              >
                <option value="morning_person">☀️ Morning Person (Peak: 09:00 - 13:00)</option>
                <option value="steady_energy">☕ Steady Energy (Peak: 11:00 - 16:00)</option>
                <option value="night_owl">🌙 Night Owl (Peak: 18:00 - 23:00)</option>
              </select>
            </div>

            <div className="flex gap-2">
              <div className="space-y-1 flex-1">
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">Start Hour</label>
                <input
                  type="text"
                  placeholder="09:00"
                  value={startHour}
                  onChange={e => setStartHour(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-center text-white focus:outline-none focus:border-emerald-500"
                  id="profile-start-input"
                />
              </div>
              <div className="space-y-1 flex-1">
                <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400">End Hour</label>
                <input
                  type="text"
                  placeholder="17:00"
                  value={endHour}
                  onChange={e => setEndHour(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-center text-white focus:outline-none focus:border-emerald-500"
                  id="profile-end-input"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                id="btn-profile-submit"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}
