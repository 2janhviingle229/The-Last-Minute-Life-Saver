import React, { useState } from 'react';
import { Database, GitFork, ShieldAlert, Cpu, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export default function ArchitecturePanel() {
  const [activeTab, setActiveTab] = useState<'diagram' | 'schema' | 'security'>('diagram');

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full" id="architecture-panel">
      {/* Panel Header */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="h-4 w-4 text-emerald-600" />
          <h3 className="font-sans font-semibold text-sm text-gray-800">System Blueprint & Schema</h3>
        </div>
        <span className="font-mono text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">
          MVP Specs
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 bg-gray-50/50 p-1">
        <button
          onClick={() => setActiveTab('diagram')}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center space-x-1.5 ${
            activeTab === 'diagram'
              ? 'bg-white text-gray-900 shadow-xs border border-gray-200'
              : 'text-gray-500 hover:text-gray-800'
          }`}
          id="btn-arch-diagram"
        >
          <GitFork className="h-3 w-3" />
          <span>Data Flow</span>
        </button>
        <button
          onClick={() => setActiveTab('schema')}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center space-x-1.5 ${
            activeTab === 'schema'
              ? 'bg-white text-gray-900 shadow-xs border border-gray-200'
              : 'text-gray-500 hover:text-gray-800'
          }`}
          id="btn-arch-schema"
        >
          <Database className="h-3 w-3" />
          <span>DB Schema</span>
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center space-x-1.5 ${
            activeTab === 'security'
              ? 'bg-white text-gray-900 shadow-xs border border-gray-200'
              : 'text-gray-500 hover:text-gray-800'
          }`}
          id="btn-arch-security"
        >
          <ShieldAlert className="h-3 w-3" />
          <span>AI Orchestration</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-4 flex-1 overflow-y-auto max-h-[380px] font-sans text-xs">
        {activeTab === 'diagram' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <h4 className="font-semibold text-gray-800 mb-1 flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5 text-blue-600" />
                Active Lifecycle (Input → Plan → Timeline)
              </h4>
              <p className="text-gray-500 leading-relaxed mb-3">
                How the engine converts frantic, high-stress user inputs into structured, bite-sized chronological deep-work schedules.
              </p>
            </div>

            {/* ASCII Flowchart */}
            <div className="bg-gray-900 text-gray-300 p-3 rounded-lg font-mono text-[10px] leading-relaxed overflow-x-auto border border-gray-800 shadow-inner">
              {`[ USER TASK dictation / text ]
            │
            ▼  (POST /api/generate-action-plan)
  ┌─────────────────────────────────────────┐
  │         GEMINI 3.5 FLASH ENGINE          │
  │   - Breaks goal into 3-5 subtasks       │
  │   - Generates 'First 10 min' low-barrier│
  │   - Creates starter copy-paste draft    │
  └─────────────────────────────────────────┘
            │
            ▼  (Structured JSON schema match)
  ┌─────────────────────────────────────────┐
  │         LIGHTWEIGHT PERSISTENCE         │
  │   - Saves subtasks into local DB        │
  │   - Binds generated AI blueprint to task│
  └─────────────────────────────────────────┘
            │
            ▼  (POST /api/generate-schedule)
  ┌─────────────────────────────────────────┐
  │        CHRONOLOGICAL SCHEDULER          │
  │   - Ingests Calendar + Active Tasks      │
  │   - Matches profile focus hours          │
  │   - Maps blocks based on energy curves   │
  └─────────────────────────────────────────┘
            │
            ▼
[ PROACTIVE TIMELINE & NEXT BEST ACTION IN UI ]`}
            </div>

            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-semibold text-slate-800 block mb-1">Data Flow Highlights:</span>
              <ul className="list-disc pl-4 text-slate-600 space-y-1">
                <li><strong>Dynamic Allocation:</strong> Sub-tasks are automatically mapped to task rows upon generation, skipping manual tracking.</li>
                <li><strong>Immutability Guard:</strong> Calendar events represent locked, unmovable time blocks; the AI schedules around them.</li>
                <li><strong>Context-Aware Drafts:</strong> Copyable drafts eliminate writer's block by supplying initial text models immediately.</li>
              </ul>
            </div>
          </motion.div>
        )}

        {activeTab === 'schema' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <h4 className="font-semibold text-gray-800 mb-1 flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-blue-600" />
                Durable Relational Database Schema Specification
              </h4>
              <p className="text-gray-500 leading-relaxed mb-3">
                For the MVP, we utilize a local JSON store that implements the schema below. This schema is fully structured to migrate to PostgreSQL (or SQLite) or NoSQL (Firestore).
              </p>
            </div>

            {/* DDL Code Block */}
            <div className="bg-gray-900 text-emerald-400 p-3 rounded-lg font-mono text-[10px] leading-relaxed overflow-x-auto border border-gray-800 shadow-inner">
              <span className="text-gray-400">-- PostgreSQL Relational Schema DDL</span><br />
              <span className="text-blue-400">CREATE TABLE</span> users (<br />
              &nbsp;&nbsp;id <span className="text-pink-400">VARCHAR(50) PRIMARY KEY</span>,<br />
              &nbsp;&nbsp;name <span className="text-pink-400">VARCHAR(100)</span>,<br />
              &nbsp;&nbsp;role <span className="text-pink-400">VARCHAR(20) DEFAULT</span> 'student',<br />
              &nbsp;&nbsp;focus_hours_start <span className="text-pink-400">VARCHAR(5) DEFAULT</span> '09:00',<br />
              &nbsp;&nbsp;focus_hours_end <span className="text-pink-400">VARCHAR(5) DEFAULT</span> '17:00',<br />
              &nbsp;&nbsp;energy_pattern <span className="text-pink-400">VARCHAR(30) DEFAULT</span> 'steady_energy'<br />
              );<br />
              <br />
              <span className="text-blue-400">CREATE TABLE</span> tasks (<br />
              &nbsp;&nbsp;id <span className="text-pink-400">VARCHAR(50) PRIMARY KEY</span>,<br />
              &nbsp;&nbsp;title <span className="text-pink-400">VARCHAR(200) NOT NULL</span>,<br />
              &nbsp;&nbsp;description <span className="text-pink-400">TEXT</span>,<br />
              &nbsp;&nbsp;deadline <span className="text-pink-400">TIMESTAMP NOT NULL</span>,<br />
              &nbsp;&nbsp;urgency <span className="text-pink-400">VARCHAR(15) CHECK</span>(urgency IN ('critical','high','medium','low')),<br />
              &nbsp;&nbsp;importance <span className="text-pink-400">VARCHAR(15) DEFAULT</span> 'medium',<br />
              &nbsp;&nbsp;status <span className="text-pink-400">VARCHAR(20) DEFAULT</span> 'pending',<br />
              &nbsp;&nbsp;category <span className="text-pink-400">VARCHAR(50) DEFAULT</span> 'General',<br />
              &nbsp;&nbsp;ai_quickstart <span className="text-pink-400">TEXT</span>,<br />
              &nbsp;&nbsp;ai_draft_template <span className="text-pink-400">TEXT</span>,<br />
              &nbsp;&nbsp;ai_steps <span className="text-pink-400">JSONB</span>, <span className="text-gray-400">-- Chronological list</span><br />
              &nbsp;&nbsp;estimated_time <span className="text-pink-400">INT DEFAULT</span> 60<br />
              );<br />
              <br />
              <span className="text-blue-400">CREATE TABLE</span> sub_tasks (<br />
              &nbsp;&nbsp;id <span className="text-pink-400">VARCHAR(50) PRIMARY KEY</span>,<br />
              &nbsp;&nbsp;task_id <span className="text-pink-400">VARCHAR(50) REFERENCES</span> tasks(id) <span className="text-pink-400">ON DELETE CASCADE</span>,<br />
              &nbsp;&nbsp;title <span className="text-pink-400">VARCHAR(255) NOT NULL</span>,<br />
              &nbsp;&nbsp;completed <span className="text-pink-400">BOOLEAN DEFAULT</span> FALSE<br />
              );<br />
              <br />
              <span className="text-blue-400">CREATE TABLE</span> calendar_events (<br />
              &nbsp;&nbsp;id <span className="text-pink-400">VARCHAR(50) PRIMARY KEY</span>,<br />
              &nbsp;&nbsp;title <span className="text-pink-400">VARCHAR(150)</span>,<br />
              &nbsp;&nbsp;start_time <span className="text-pink-400">VARCHAR(5)</span>,<br />
              &nbsp;&nbsp;end_time <span className="text-pink-400">VARCHAR(5)</span><br />
              );
            </div>
          </motion.div>
        )}

        {activeTab === 'security' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <h4 className="font-semibold text-gray-800 mb-1 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5 text-blue-600" />
                Structured JSON Output Guardrails
              </h4>
              <p className="text-gray-500 leading-relaxed mb-3">
                To guarantee production reliability, we configure the Gemini SDK with strict response schemas. This eliminates erratic hallucinations or free-form text wrapping that usually breaks client interfaces.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2">
              <span className="font-semibold text-slate-800 block">Orchestration Highlights:</span>
              <div className="flex items-start space-x-2 text-slate-600">
                <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-mono mt-0.5">1</span>
                <p><strong>ResponseMimeType:</strong> Explicitly locked to <code className="bg-gray-100 px-1 py-0.5 rounded text-pink-600">"application/json"</code> via SDK configs.</p>
              </div>
              <div className="flex items-start space-x-2 text-slate-600">
                <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-mono mt-0.5">2</span>
                <p><strong>Strict Type Schemas:</strong> Uses Gemini 3 series SDK Type enums (<code className="bg-gray-100 px-1 py-0.5 rounded text-pink-600">Type.OBJECT</code>, <code className="bg-gray-100 px-1 py-0.5 rounded text-pink-600">Type.ARRAY</code>) to validate field shapes before returning data to Express.</p>
              </div>
              <div className="flex items-start space-x-2 text-slate-600">
                <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-mono mt-0.5">3</span>
                <p><strong>Proactive Schedule:</strong> The schedule parser sorts time slots chronologically, ensuring events and breaks weave naturally together without overlapping slots.</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
