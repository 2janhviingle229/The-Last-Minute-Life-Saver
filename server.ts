import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { DBState, Task, CalendarEvent, ScheduleItem, UserProfile, ScheduleItemType } from "./src/types.js";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "server-db.json");

// -------------------------------------------------------------------------
// DATABASE INIT & OPERATIONS
// -------------------------------------------------------------------------
const defaultProfile: UserProfile = {
  name: "Jane Doe",
  role: "student",
  focusHoursStart: "09:00",
  focusHoursEnd: "18:00",
  energyPattern: "night_owl",
};

const defaultTasks: Task[] = [
  {
    id: "t1",
    title: "Finish Chemistry Lab Report",
    description: "Need to document findings from Experiment 4, draft conclusion, and draw graphs for submission.",
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
    urgency: "critical",
    importance: "high",
    status: "in_progress",
    category: "Study",
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "s1_1", title: "Calculate average pH kinetics values", completed: true },
      { id: "s1_2", title: "Draft discussion section on experimental error", completed: false },
      { id: "s1_3", title: "Plot the concentration calibration curve chart", completed: false },
      { id: "s1_4", title: "Write the 300-word introduction and hypothesis", completed: false }
    ],
    aiPlan: {
      quickstart: "Create a Google Doc named 'Chemistry Lab 4 Draft' and paste the experimental table.",
      draftTemplate: "Subject: Urgent: Clarification on Lab Report 4 pH Values\nDear Professor,\n\nI am currently finalizing my Experiment 4 lab report and noticed a slight outlier in our pH results around 14:00. Would you suggest plotting this data point, or should we filter it out using Chauvenet's criterion?\n\nThank you,\nJane Doe",
      steps: [
        "Calculate the mean and standard error of experimental pH values.",
        "Draw concentration graphs using spreadsheet software.",
        "Write discussion explaining why higher temperatures yielded faster kinetics.",
        "Review lab manual formatting rubric and compile PDF."
      ],
      estimatedTimeMinutes: 90,
      motivationTip: "Starting is 90% of the battle. Open the document, write one sentence, and see where it takes you."
    }
  },
  {
    id: "t2",
    title: "Prepare Presentation Slides",
    description: "Prepare presentation slide deck for the upcoming project review session.",
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    urgency: "medium",
    importance: "high",
    status: "pending",
    category: "Work",
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "s2_1", title: "Outline executive summary slide", completed: false },
      { id: "s2_2", title: "Collect group project screenshots", completed: false }
    ],
    aiPlan: null
  }
];

const defaultCalendar: CalendarEvent[] = [
  {
    id: "c1",
    title: "Intro to Artificial Intelligence",
    start: "10:00",
    end: "11:30",
    isSimulated: true
  },
  {
    id: "c2",
    title: "Chemistry Lab Sync",
    start: "14:00",
    end: "14:45",
    isSimulated: true
  }
];

const defaultSchedule: ScheduleItem[] = [
  {
    id: "sch_1",
    timeSlot: "09:00 - 09:30",
    activity: "Daily Kickoff & Goal Verification",
    type: "buffer",
    taskId: null,
    durationMinutes: 30,
    energyRequired: "low"
  },
  {
    id: "sch_2",
    timeSlot: "10:00 - 11:30",
    activity: "Intro to Artificial Intelligence",
    type: "calendar_event",
    taskId: null,
    durationMinutes: 90,
    energyRequired: "medium"
  },
  {
    id: "sch_3",
    timeSlot: "11:30 - 13:00",
    activity: "Deep Focus: Chemistry Lab Report (pH calculations & discussion)",
    type: "task",
    taskId: "t1",
    durationMinutes: 90,
    energyRequired: "high"
  },
  {
    id: "sch_4",
    timeSlot: "13:00 - 14:00",
    activity: "Lunch Break",
    type: "break",
    taskId: null,
    durationMinutes: 60,
    energyRequired: "low"
  },
  {
    id: "sch_5",
    timeSlot: "14:00 - 14:45",
    activity: "Chemistry Lab Sync",
    type: "calendar_event",
    taskId: null,
    durationMinutes: 45,
    energyRequired: "medium"
  },
  {
    id: "sch_6",
    timeSlot: "14:45 - 16:15",
    activity: "Deep Focus: Prepare Slide outline",
    type: "task",
    taskId: "t2",
    durationMinutes: 90,
    energyRequired: "high"
  },
  {
    id: "sch_7",
    timeSlot: "16:15 - 16:30",
    activity: "Afternoon Coffee Break",
    type: "break",
    taskId: null,
    durationMinutes: 15,
    energyRequired: "low"
  }
];

function getInitialDBState(): DBState {
  return {
    profile: defaultProfile,
    tasks: defaultTasks,
    calendar: defaultCalendar,
    schedule: defaultSchedule
  };
}

function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading database file, resetting to default:", error);
  }
  const defaultState = getInitialDBState();
  saveDB(defaultState);
  return defaultState;
}

function saveDB(state: DBState): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to database file:", error);
  }
}

// -------------------------------------------------------------------------
// LAZY-LOAD GEMINI CLIENT FOR SAFETY
// -------------------------------------------------------------------------
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is missing. Please set your Gemini API key in the Settings Secrets tab.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Helper to check if API key is present
const hasApiKey = () => !!process.env.GEMINI_API_KEY;

// -------------------------------------------------------------------------
// ENDPOINTS
// -------------------------------------------------------------------------

// Health & Config status
app.get("/api/status", (req, res) => {
  res.json({
    status: "ok",
    apiKeyConfigured: hasApiKey(),
    dbFile: DB_FILE
  });
});

// Full state retrieval
app.get("/api/db", (req, res) => {
  res.json(loadDB());
});

// Reset database
app.post("/api/db/reset", (req, res) => {
  const defaultState = getInitialDBState();
  saveDB(defaultState);
  res.json({ message: "Database reset to defaults", state: defaultState });
});

// Profile endpoints
app.get("/api/profile", (req, res) => {
  const db = loadDB();
  res.json(db.profile);
});

app.post("/api/profile", (req, res) => {
  const db = loadDB();
  db.profile = { ...db.profile, ...req.body };
  saveDB(db);
  res.json(db.profile);
});

// Tasks CRUD
app.get("/api/tasks", (req, res) => {
  const db = loadDB();
  res.json(db.tasks);
});

app.post("/api/tasks", (req, res) => {
  const db = loadDB();
  const { id, title, description, deadline, urgency, importance, status, category, subtasks } = req.body;

  if (id) {
    // Update existing
    db.tasks = db.tasks.map(t => {
      if (t.id === id) {
        return {
          ...t,
          title: title ?? t.title,
          description: description ?? t.description,
          deadline: deadline ?? t.deadline,
          urgency: urgency ?? t.urgency,
          importance: importance ?? t.importance,
          status: status ?? t.status,
          category: category ?? t.category,
          subtasks: subtasks ?? t.subtasks
        };
      }
      return t;
    });
    const updated = db.tasks.find(t => t.id === id);
    saveDB(db);
    res.json(updated);
  } else {
    // Create new
    const newTask: Task = {
      id: "task_" + Math.random().toString(36).substr(2, 9),
      title: title || "New Task",
      description: description || "",
      deadline: deadline || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      urgency: urgency || "medium",
      importance: importance || "medium",
      status: status || "pending",
      category: category || "General",
      createdAt: new Date().toISOString(),
      subtasks: subtasks || [],
      aiPlan: null
    };
    db.tasks.unshift(newTask);
    saveDB(db);
    res.status(201).json(newTask);
  }
});

app.delete("/api/tasks/:id", (req, res) => {
  const db = loadDB();
  const taskId = req.params.id;
  db.tasks = db.tasks.filter(t => t.id !== taskId);
  // Also clean task association from schedule
  db.schedule = db.schedule.map(sch => {
    if (sch.taskId === taskId) {
      return { ...sch, taskId: null };
    }
    return sch;
  });
  saveDB(db);
  res.json({ message: "Task deleted", id: taskId });
});

// Toggle Subtask
app.post("/api/tasks/:id/subtasks/:subtaskId/toggle", (req, res) => {
  const db = loadDB();
  const { id, subtaskId } = req.params;

  db.tasks = db.tasks.map(t => {
    if (t.id === id) {
      const updatedSubtasks = t.subtasks.map(sub => {
        if (sub.id === subtaskId) {
          return { ...sub, completed: !sub.completed };
        }
        return sub;
      });
      return { ...t, subtasks: updatedSubtasks };
    }
    return t;
  });

  const updatedTask = db.tasks.find(t => t.id === id);
  saveDB(db);
  res.json(updatedTask);
});

// Toggle Task Status
app.post("/api/tasks/:id/toggle-status", (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const { status } = req.body; // 'pending' | 'in_progress' | 'completed'

  db.tasks = db.tasks.map(t => {
    if (t.id === id) {
      return { ...t, status };
    }
    return t;
  });

  const updatedTask = db.tasks.find(t => t.id === id);
  saveDB(db);
  res.json(updatedTask);
});

// Calendar CRUD
app.get("/api/calendar", (req, res) => {
  const db = loadDB();
  res.json(db.calendar);
});

app.post("/api/calendar", (req, res) => {
  const db = loadDB();
  const { title, start, end } = req.body;
  const newEvent: CalendarEvent = {
    id: "cal_" + Math.random().toString(36).substr(2, 9),
    title: title || "Class/Meeting",
    start: start || "12:00",
    end: end || "13:00",
    isSimulated: true
  };
  db.calendar.push(newEvent);
  saveDB(db);
  res.status(201).json(newEvent);
});

app.delete("/api/calendar/:id", (req, res) => {
  const db = loadDB();
  db.calendar = db.calendar.filter(c => c.id !== req.params.id);
  saveDB(db);
  res.json({ message: "Calendar event deleted", id: req.params.id });
});

// -------------------------------------------------------------------------
// PROACTIVE AI ENDPOINTS (GEMINI INTEGRATION)
// -------------------------------------------------------------------------

// Endpoint 1: Generate Action Plan (Breaks goal into sub-tasks + quickstart template)
app.post("/api/generate-action-plan", async (req, res) => {
  const { taskId, userText } = req.body;
  const db = loadDB();

  // Find task
  const taskIndex = db.tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1) {
    return res.status(404).json({ error: "Task not found" });
  }
  const task = db.tasks[taskIndex];

  try {
    const ai = getAI();
    const systemPrompt = `You are "The Last-Minute Life Saver" - an incredibly supportive, proactive AI productivity assistant.
The user is facing inertia or stress due to an impending deadline or a complex, vague goal.
Your job is to break down this task into 3-5 hyper-actionable chronological subtasks and create an Action Plan.

Keep the "quickstart" ultra-low friction (e.g. "Just open your document, write the title, and write 3 words").
The "draftTemplate" must be a ready-to-copy, high-value starter draft tailored to the task - e.g., if it's an essay, give a structured intro skeleton; if it's asking a professor for an extension, give the exact email draft; if it's coding, give a starter script or boilerplate; if it's studying, give a cheat-sheet outline. Include actual template variables.
The "steps" must be practical, sequential instructions.
Choose the total estimated time in minutes.
Provide a powerful motivation tip.

Format your response as a strict JSON object that fits the specified schema.`;

    const userPrompt = `
Task Title: "${task.title}"
Task Description: "${task.description}"
User's situation context/constraints: "${userText || "No additional context provided. Help me get started immediately."}"
User Role: "${db.profile.role}"
User Energy Level Pattern: "${db.profile.energyPattern}"
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quickstart: { 
              type: Type.STRING, 
              description: "A highly actionable, 10-minute micro-step to break inertia. Very supportive." 
            },
            draftTemplate: { 
              type: Type.STRING, 
              description: "A detailed pre-filled markdown-formatted template, skeleton, introductory paragraph, starter draft, email draft, or code outline matching the task." 
            },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-5 chronological, realistic action steps."
            },
            estimatedTimeMinutes: { 
              type: Type.INTEGER, 
              description: "Total estimated time to complete the entire task, in minutes." 
            },
            motivationTip: { 
              type: Type.STRING, 
              description: "A high-energy, encouraging motivation tip to kickstart action." 
            },
            subtasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-5 granular checklist titles to register for this task in the checklist."
            }
          },
          required: ["quickstart", "draftTemplate", "steps", "estimatedTimeMinutes", "motivationTip", "subtasks"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const planData = JSON.parse(resultText);

    // Update the task in DB with generated subtasks and plan
    const generatedSubtasks = planData.subtasks.map((title: string, index: number) => ({
      id: `s_${task.id}_${index}_` + Math.random().toString(36).substr(2, 4),
      title,
      completed: false
    }));

    db.tasks[taskIndex].aiPlan = {
      quickstart: planData.quickstart,
      draftTemplate: planData.draftTemplate,
      steps: planData.steps,
      estimatedTimeMinutes: Number(planData.estimatedTimeMinutes) || 60,
      motivationTip: planData.motivationTip
    };
    db.tasks[taskIndex].subtasks = [...db.tasks[taskIndex].subtasks, ...generatedSubtasks];
    
    saveDB(db);
    res.json(db.tasks[taskIndex]);

  } catch (error: any) {
    console.error("Gemini AI Action Plan generation failed:", error);
    // Return a solid mock plan if API key is not configured or fails
    const fallbackPlan = {
      quickstart: "Create your workspace right now. Open a document, type '" + task.title + "', and format the title in bold. That is your 1-minute victory.",
      draftTemplate: "### Starter Skeleton for: " + task.title + "\n\n1. **Executive Summary / Purpose**\n   - Core Objective: [Enter 1 sentence on why this is being built/written]\n   - Key Problem Addressed: [Insert problem]\n\n2. **Detailed Breakdown & Research**\n   - Area A: [Detail 1]\n   - Area B: [Detail 2]\n\n3. **Conclusion / Actions Needed**\n   - Next actionable milestone: [Insert immediate next step]",
      steps: [
        "Create the project file or framework directory.",
        "Outline the three primary headers or structural steps.",
        "Flesh out Section 1 with bullet points.",
        "Add a summary review step to check against the rubric."
      ],
      estimatedTimeMinutes: 60,
      motivationTip: "Inertia is a physical force. Pushing past the first 2 minutes changes the friction from static to sliding. Push!"
    };

    const generatedSubtasks = [
      { id: `s_fallback_${Math.random()}`, title: "Set up project document & title", completed: false },
      { id: `s_fallback_${Math.random()}`, title: "Outline main sections / arguments", completed: false },
      { id: `s_fallback_${Math.random()}`, title: "Write the introductory paragraph", completed: false }
    ];

    db.tasks[taskIndex].aiPlan = fallbackPlan;
    db.tasks[taskIndex].subtasks = [...db.tasks[taskIndex].subtasks, ...generatedSubtasks];
    
    saveDB(db);
    res.json({
      ...db.tasks[taskIndex],
      _warning: "AI generation failed or GEMINI_API_KEY is not configured. Served high-quality procedural blueprint template as fallback.",
      _errorDetails: error.message
    });
  }
});

// Endpoint 2: Intelligent Scheduling (Dynamic schedule generator based on tasks and calendar events)
app.post("/api/generate-schedule", async (req, res) => {
  const db = loadDB();
  const activeTasks = db.tasks.filter(t => t.status !== "completed");
  const calendarEvents = db.calendar;

  if (activeTasks.length === 0) {
    return res.status(400).json({ error: "No active tasks to schedule! Create a task first." });
  }

  try {
    const ai = getAI();
    const systemPrompt = `You are "The Last-Minute Life Saver" - an elite scheduler designed to arrange a user's day optimally.
The user is a "${db.profile.role}" with focus hours from ${db.profile.focusHoursStart} to ${db.profile.focusHoursEnd}, following a "${db.profile.energyPattern}" energy pattern.

Arrange the daily schedule step-by-step. Include:
1. All calendar events at their fixed times (they are immutable blocks).
2. Deep work blocks for the active tasks based on urgency and importance. Put high-energy, critical tasks where the user's energy pattern is strongest (night owls work late, morning people work early).
3. Healthy breaks (15-30 mins) after intense sessions.
4. Buffer time for admin catchups or meal breaks.
5. Focus strictly within focus hours (${db.profile.focusHoursStart} to ${db.profile.focusHoursEnd}) unless critical deadlines override.

Output a strict JSON array of schedule items matching the response schema. Keep timeSlots in chronological order and correctly formatted (HH:MM - HH:MM).`;

    const userPrompt = `
User Profile:
- Role: ${db.profile.role}
- Focus Hours: ${db.profile.focusHoursStart} to ${db.profile.focusHoursEnd}
- Energy Pattern: ${db.profile.energyPattern}

Active Tasks to Schedule:
${JSON.stringify(activeTasks.map(t => ({ id: t.id, title: t.title, description: t.description, urgency: t.urgency, importance: t.importance })), null, 2)}

Simulated Fixed Calendar Events (must be kept at these exact times):
${JSON.stringify(calendarEvents, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timeSlot: { 
                type: Type.STRING, 
                description: "Format: HH:MM - HH:MM, e.g. 09:30 - 11:00" 
              },
              activity: { 
                type: Type.STRING, 
                description: "Title of the activity, e.g. 'Deep Focus: Work on " + activeTasks[0].title + "'" 
              },
              type: { 
                type: Type.STRING, 
                description: "Must be exactly one of: 'task', 'calendar_event', 'break', 'buffer'" 
              },
              taskId: { 
                type: Type.STRING, 
                description: "If type is 'task', specify the matching task ID from the list, otherwise null" 
              },
              durationMinutes: { 
                type: Type.INTEGER, 
                description: "Duration of this block in minutes" 
              },
              energyRequired: { 
                type: Type.STRING, 
                description: "Must be exactly one of: 'high', 'medium', 'low'" 
              }
            },
            required: ["timeSlot", "activity", "type", "taskId", "durationMinutes", "energyRequired"]
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const generatedSchedule = JSON.parse(resultText);
    
    // Assign unique IDs to schedule items
    const scheduleWithIds: ScheduleItem[] = generatedSchedule.map((item: any, idx: number) => ({
      id: `sch_gen_${idx}_` + Math.random().toString(36).substr(2, 4),
      timeSlot: item.timeSlot,
      activity: item.activity,
      type: item.type as ScheduleItemType,
      taskId: item.taskId,
      durationMinutes: Number(item.durationMinutes) || 30,
      energyRequired: item.energyRequired as 'high' | 'medium' | 'low'
    }));

    db.schedule = scheduleWithIds;
    saveDB(db);
    res.json(scheduleWithIds);

  } catch (error: any) {
    console.error("Gemini AI Schedule generation failed:", error);
    // Create a robust fallback schedule based on active tasks and calendar events
    const fallbackSchedule: ScheduleItem[] = [];
    let currentHour = 9;
    let currentMin = 0;

    const pad = (n: number) => n.toString().padStart(2, '0');
    const formatTime = (h: number, m: number) => `${pad(h)}:${pad(m)}`;

    // Add kickoff
    fallbackSchedule.push({
      id: `sch_fb_kickoff`,
      timeSlot: "09:00 - 09:30",
      activity: "Dynamic AI Schedule Kickoff",
      type: "buffer",
      taskId: null,
      durationMinutes: 30,
      energyRequired: "low"
    });
    currentHour = 9;
    currentMin = 30;

    // Weave fixed events and tasks
    calendarEvents.forEach((evt, idx) => {
      const [startH, startM] = evt.start.split(":").map(Number);
      const [endH, endM] = evt.end.split(":").map(Number);
      
      // If we have gap time before this event, fill with task if possible
      const startMinutes = startH * 60 + startM;
      const currentMinutes = currentHour * 60 + currentMin;

      if (startMinutes > currentMinutes && activeTasks.length > 0) {
        const gap = startMinutes - currentMinutes;
        const taskToSchedule = activeTasks[idx % activeTasks.length];
        fallbackSchedule.push({
          id: `sch_fb_task_${idx}`,
          timeSlot: `${formatTime(currentHour, currentMin)} - ${evt.start}`,
          activity: `Focus: ${taskToSchedule.title}`,
          type: "task",
          taskId: taskToSchedule.id,
          durationMinutes: gap,
          energyRequired: taskToSchedule.urgency === "critical" ? "high" : "medium"
        });
      }

      // Add the calendar event
      fallbackSchedule.push({
        id: `sch_fb_evt_${idx}`,
        timeSlot: `${evt.start} - ${evt.end}`,
        activity: evt.title,
        type: "calendar_event",
        taskId: null,
        durationMinutes: (endH * 60 + endM) - (startH * 60 + startM),
        energyRequired: "medium"
      });

      currentHour = endH;
      currentMin = endM;

      // Add small break
      const breakEndMin = (currentMin + 15) % 60;
      const breakEndHour = currentHour + Math.floor((currentMin + 15) / 60);
      fallbackSchedule.push({
        id: `sch_fb_brk_${idx}`,
        timeSlot: `${formatTime(currentHour, currentMin)} - ${formatTime(breakEndHour, breakEndMin)}`,
        activity: "Recharge Break",
        type: "break",
        taskId: null,
        durationMinutes: 15,
        energyRequired: "low"
      });
      currentHour = breakEndHour;
      currentMin = breakEndMin;
    });

    // Add remaining tasks at the end
    activeTasks.forEach((task, idx) => {
      // Avoid duplicate slots, just append blocks
      const blockStartH = currentHour;
      const blockStartM = currentMin;
      const blockEndMin = (currentMin + 60) % 60;
      const blockEndHour = currentHour + Math.floor((currentMin + 60) / 60);

      fallbackSchedule.push({
        id: `sch_fb_task_end_${idx}`,
        timeSlot: `${formatTime(blockStartH, blockStartM)} - ${formatTime(blockEndHour, blockEndMin)}`,
        activity: `Focus Session: ${task.title}`,
        type: "task",
        taskId: task.id,
        durationMinutes: 60,
        energyRequired: "high"
      });

      currentHour = blockEndHour;
      currentMin = blockEndMin;
    });

    db.schedule = fallbackSchedule;
    saveDB(db);

    res.json(fallbackSchedule);
  }
});

// -------------------------------------------------------------------------
// VITE DEV SERVER OR STATIC FILES
// -------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite only in development to save memory and avoid production bundle errors
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite middleware (Development Mode)");
  } else {
    // Serve production static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static assets from /dist (Production Mode)");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Last-Minute Life Saver MVP running at http://localhost:${PORT}`);
  });
}

startServer();
