# 🚨 The Last-Minute Life Saver MVP

An AI-powered proactive productivity companion designed to assist students, professionals, and entrepreneurs in planning, prioritizing, and executing critical tasks before deadlines are missed. Unlike traditional passive lists, this app actively breaks cognitive inertia by generating instant templates, chronological checkpoints, and customized energy-aware schedules.

---

## 🚀 Key Features

*   **Intelligent Prioritization & Scheduling (Agenda Engine):**
    *   Ingests tasks, deadlines, and fixed commitments.
    *   Generates custom daily schedules matching your circadian energy pattern (Morning Person vs. Night Owl) within specified focus windows.
*   **Context-Aware, Actionable Reminders (Momentum Trigger):**
    *   Provides a highly supportive **"First 10-Minutes" micro-action** to completely eliminate procrastination and writer's block.
*   **Autonomous Task Planning (AI Agents):**
    *   Transforms broad, high-stress, or vague objectives (e.g., *"Finish lab report"*) into 3–5 granular, sequential sub-tasks with real checklists.
*   **Voice-to-Text Dictation:**
    *   Native Web Speech API integration allows dictating tasks or brain dumps directly into the title or description boxes.
*   **Google/Outlook Calendar Sim Feeds:**
    *   Allows inputting immutable commitment blocks (like lectures, team syncs, or flight schedules) so the AI scheduling engine weaves focus blocks naturally around them.

---

## 🛠️ Architecture and Data Flow

```
[ USER TASK dictation / text ]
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
[ PROACTIVE TIMELINE & NEXT BEST ACTION IN UI ]
```

---

## 🗄️ Relational Database Schema Specification

Below is the structured schema design designed for a PostgreSQL database or lightweight SQL engine. The MVP currently persists state dynamically using an Express-based JSON store in `server-db.json` implementing these exact interfaces:

```sql
-- Users Table
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'student',
  focus_hours_start VARCHAR(5) DEFAULT '09:00',
  focus_hours_end VARCHAR(5) DEFAULT '17:00',
  energy_pattern VARCHAR(30) DEFAULT 'steady_energy'
);

-- Tasks Table
CREATE TABLE tasks (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  deadline TIMESTAMP NOT NULL,
  urgency VARCHAR(15) CHECK (urgency IN ('critical','high','medium','low')),
  importance VARCHAR(15) DEFAULT 'medium',
  status VARCHAR(20) DEFAULT 'pending',
  category VARCHAR(50) DEFAULT 'General',
  ai_quickstart TEXT,
  ai_draft_template TEXT,
  ai_steps JSONB, -- Chronological milestone string array
  estimated_time INT DEFAULT 60
);

-- Sub-Tasks Checklist Table
CREATE TABLE sub_tasks (
  id VARCHAR(50) PRIMARY KEY,
  task_id VARCHAR(50) REFERENCES tasks(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT FALSE
);

-- Synced Calendar Events Table
CREATE TABLE calendar_events (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(150),
  start_time VARCHAR(5), -- HH:MM
  end_time VARCHAR(5)    -- HH:MM
);
```

---

## ⚡ Tech Stack

*   **Frontend:** React 19, Tailwind CSS 4, Lucide-React, Motion (animations)
*   **Backend:** Node.js, Express, tsx
*   **AI Orchestration:** `@google/genai` TypeScript SDK utilizing modern Gemini 3.5 Flash models with **strict JSON schema outputs** for 100% deterministic parsing.
*   **Build System:** Vite 6 & Esbuild (bundled server compilation)

---

## ⚙️ Running Locally

### 1. Configure the Environment
Create a `.env` file in the root directory (based on `.env.example`):
```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"
```

### 2. Install dependencies
```bash
npm install
```

### 3. Launch Development Server
```bash
npm run dev
```
Open your browser to `http://localhost:3000` to interact with the companion.

---

## 💎 Design Concept
Designed around a clean, high-contrast, professional visual system:
*   **Inter** for high-readability body copy.
*   **JetBrains Mono** for status flags and time slot labels.
*   Polished alert-state styling, micro-interactions, responsive grids, and collapsible workspace components.
