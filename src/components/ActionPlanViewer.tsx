import React, { useState } from 'react';
import { Copy, Check, Sparkles, Flame, CheckSquare, Square, FileText, ClipboardList } from 'lucide-react';
import { Task } from '../types.js';

interface ActionPlanViewerProps {
  task: Task | null;
}

export default function ActionPlanViewer({ task }: ActionPlanViewerProps) {
  const [copied, setCopied] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [quickstartDone, setQuickstartDone] = useState(false);

  // Sync draft text with task
  React.useEffect(() => {
    if (task?.aiPlan) {
      setDraftText(task.aiPlan.draftTemplate);
      setQuickstartDone(false);
    } else {
      setDraftText('');
    }
  }, [task]);

  const handleCopy = () => {
    navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!task) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]" id="plan-viewer-placeholder">
        <Sparkles className="h-8 w-8 text-red-400 mb-2 animate-bounce" />
        <h4 className="font-sans font-bold text-sm text-gray-800">No Active Sandbox Goal</h4>
        <p className="text-gray-400 text-xs mt-1 max-w-[260px]">
          Select an impending task from the list and tap **Plan** to load your proactive AI action dashboard.
        </p>
      </div>
    );
  }

  if (!task.aiPlan) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]" id="plan-viewer-no-plan">
        <ClipboardList className="h-8 w-8 text-red-500 mb-2" />
        <h4 className="font-sans font-bold text-sm text-gray-800">Generate Proactive AI Blueprint</h4>
        <p className="text-gray-400 text-xs mt-1 max-w-[280px] mb-4">
          "{task.title}" is currently listed without structural action steps. Generate an active plan to continue.
        </p>
        <span className="font-mono text-[10px] bg-red-50 text-red-600 px-2.5 py-1 rounded-full border border-red-100">
          Awaiting Action
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full" id="plan-viewer-active">
      {/* Viewer Header */}
      <div className="bg-red-50/50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <Sparkles className="h-4 w-4 text-red-500" />
          <h3 className="font-sans font-bold text-sm text-gray-800">Action Sandbox: {task.title}</h3>
        </div>
        <span className="font-mono text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold border border-red-200">
          Est. {task.aiPlan.estimatedTimeMinutes} Min
        </span>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto max-h-[500px]">
        {/* 1. First 10 Minutes Momentum Card */}
        <div 
          onClick={() => setQuickstartDone(!quickstartDone)}
          className={`border rounded-xl p-4 transition-all duration-300 cursor-pointer flex items-start space-x-3 shadow-xs ${
            quickstartDone 
              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800' 
              : 'bg-red-500/[0.04] border-red-200 hover:border-red-300 hover:shadow-xs'
          }`}
          id="quickstart-card"
        >
          <div className="mt-0.5" id="btn-toggle-quickstart">
            {quickstartDone ? (
              <CheckSquare className="h-5 w-5 text-emerald-600" />
            ) : (
              <Square className="h-5 w-5 text-red-400" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className={`text-[10px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded ${quickstartDone ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                10-Min Momentum Trigger
              </span>
              {!quickstartDone && <Flame className="h-3 w-3 text-red-500 animate-pulse" />}
            </div>
            <h4 className={`text-xs font-semibold mt-1 ${quickstartDone ? 'line-through text-emerald-600' : 'text-gray-800'}`}>
              {task.aiPlan.quickstart}
            </h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              Cognitive inertia is highest before you begin. Check this block once you have accomplished this tiny 10-minute starter victory!
            </p>
          </div>
        </div>

        {/* 2. Auto-Generated Draft Workspace */}
        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50 flex flex-col" id="draft-workspace">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-1.5 text-gray-700">
              <FileText className="h-4 w-4 text-gray-500" />
              <span className="text-xs font-bold font-sans">AI Starter Template / Draft</span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 border border-gray-200 bg-white hover:bg-gray-100 px-2 py-1 rounded text-[10px] text-gray-600 transition-colors cursor-pointer"
              id="btn-copy-draft"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy Template</span>
                </>
              )}
            </button>
          </div>
          <textarea
            value={draftText}
            onChange={e => setDraftText(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg p-3 text-xs text-slate-700 font-mono leading-relaxed h-36 focus:outline-none focus:border-red-400 focus:bg-white resize-none"
            id="draft-textarea"
          />
        </div>

        {/* 3. Chronological Milestone Steps */}
        <div className="space-y-2" id="milestones-container">
          <h4 className="text-xs font-bold text-gray-700 uppercase font-mono tracking-wider">
            Chronological Checklist Blueprint
          </h4>
          <div className="space-y-2 pl-1.5 border-l border-red-100">
            {task.aiPlan.steps.map((step, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-xs text-gray-600">
                <span className="bg-red-50 text-red-600 border border-red-100 text-[10px] h-4.5 w-4.5 rounded-full flex items-center justify-center font-bold font-mono mt-0.5">
                  {idx + 1}
                </span>
                <p className="leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Motivation Tip */}
        <div className="bg-yellow-50/50 border border-yellow-100 p-3.5 rounded-xl flex items-start space-x-2.5" id="motivation-box">
          <Flame className="h-4 w-4 text-amber-500 mt-0.5 animate-pulse" />
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-amber-700 tracking-wide">
              Adrenaline Spark
            </span>
            <p className="text-xs text-slate-600 italic mt-0.5 leading-relaxed">
              "{task.aiPlan.motivationTip}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
