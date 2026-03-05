'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { FiHome, FiMessageSquare, FiList, FiSettings } from 'react-icons/fi'
import { format, getISOWeek } from 'date-fns'

import DashboardSection from './sections/DashboardSection'
import CommandCenterSection from './sections/CommandCenterSection'
import TrackersSection from './sections/TrackersSection'
import SettingsSection from './sections/SettingsSection'

// Agent IDs
const DAILY_BRIEFING_AGENT = '69a57f084d5ec7939f23f781'
const COMMAND_CENTER_AGENT = '69a57eec4afb5731cf5c7073'
const EVENING_REVIEW_AGENT = '69a57eec690e6e7bd74bda0e'
const WEEKLY_REVIEW_AGENT = '69a57eed690e6e7bd74bda10'

const AGENTS = [
  { id: DAILY_BRIEFING_AGENT, name: 'Daily Briefing', purpose: 'Generates structured daily execution plans' },
  { id: COMMAND_CENTER_AGENT, name: 'Command Center', purpose: 'Logs assignments, ideas, and handles queries' },
  { id: EVENING_REVIEW_AGENT, name: 'Evening Review', purpose: 'Analyzes daily completion and adjustments' },
  { id: WEEKLY_REVIEW_AGENT, name: 'Weekly Review', purpose: 'Summarizes weekly progress and roadmaps' },
]

function parseAgentResponse(result: any) {
  try {
    let data = result?.response
    if (typeof data === 'string') {
      try { data = JSON.parse(data) } catch { /* keep as string */ }
    }
    if (data?.result) {
      let inner = data.result
      if (typeof inner === 'string') {
        try { inner = JSON.parse(inner) } catch { /* keep as string */ }
      }
      // If inner is an object with only a 'text' key that itself contains JSON, parse it
      if (inner && typeof inner === 'object' && typeof inner.text === 'string') {
        try {
          const parsed = JSON.parse(inner.text)
          if (parsed && typeof parsed === 'object') return parsed
        } catch { /* not JSON text, continue */ }
      }
      // If inner is a plain text wrapper { text: "..." } with no structured data, wrap as message
      if (inner && typeof inner === 'object' && Object.keys(inner).length === 1 && typeof inner.text === 'string') {
        return { message: inner.text }
      }
      return inner
    }
    // Fallback: if data has a message but no result key
    if (data && typeof data === 'object' && typeof data.message === 'string' && !data.result) {
      return { message: data.message }
    }
    return data
  } catch {
    return null
  }
}

const SAMPLE_BRIEFING = {
  strategic_focus: ['Complete Math Problem Set', 'Prepare Physics Lab', 'Skill Development: Python'],
  academic_blocks: [
    { subject: 'Mathematics', time: '8:00 AM', task: 'Linear Algebra Problem Set 4', duration: '90 min', calendar_event_created: true },
    { subject: 'Physics', time: '10:00 AM', task: 'Review Pendulum Experiment Notes', duration: '60 min', calendar_event_created: true },
    { subject: 'English', time: '2:00 PM', task: 'Essay Revision', duration: '45 min', calendar_event_created: true },
  ],
  skill_block: { focus: 'Python Data Structures', time: '4:00 PM', tasks: ['Complete linked list exercises', 'Review hash map implementations', 'Practice 2 LeetCode problems'], calendar_event_created: true },
  fitness_block: { activity: 'Basketball Practice', time: '6:00 PM', details: 'Court 2, focus on three-point shooting drills', calendar_event_created: true },
  financial_block: { focus: 'Budget Review', time: '8:00 PM', tasks: ['Review weekly spending', 'Update savings tracker'], calendar_event_created: true },
  reflection_prompt: 'What is one thing you learned today that changed your perspective?',
  email_status: 'Sent successfully',
  calendar_events: [
    { title: 'Math Study Group', time: '9:30 AM', source: 'existing' },
    { title: 'Career Counseling', time: '1:00 PM', source: 'existing' },
    { title: 'Team Meeting', time: '5:00 PM', source: 'existing' },
    { title: 'Linear Algebra Block', time: '8:00 AM', source: 'created' },
    { title: 'Physics Review Block', time: '10:00 AM', source: 'created' },
  ],
  summary: 'Focused day with 3 academic blocks, skill development in Python, and basketball practice. Stay consistent with your non-negotiables.',
}

const SAMPLE_EVENING = {
  date: '2026-03-02',
  completion_percentage: 85,
  non_negotiables: [
    { habit: 'Sleep (10:30pm-6am)', status: 'Completed', notes: 'On time' },
    { habit: 'Exercise', status: 'Completed', notes: '30 min jog' },
    { habit: 'Water (3L)', status: 'Completed', notes: '3.2L' },
    { habit: 'Reading (30min)', status: 'Completed', notes: 'Atomic Habits Ch.5' },
    { habit: 'Meditation (10min)', status: 'Completed', notes: 'Morning session' },
    { habit: 'School Review', status: 'Completed', notes: 'Reviewed all notes' },
    { habit: 'Assignments', status: 'Missed', notes: 'Partially done' },
  ],
  tasks_completed: ['Math Problem Set 4', 'Physics Lab Review', 'Python Exercises'],
  tasks_missed: ['Essay Revision'],
  adjustment_notes: ['Move essay revision to morning slot tomorrow', 'Complete remaining assignments early'],
  tomorrow_priorities: ['Complete essay revision first thing', 'Prepare for career counseling follow-up', 'Finish assignment backlog'],
  summary: 'Solid day overall at 85% completion. Main gap was the essay revision and incomplete assignments.',
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  data?: any
  timestamp: string
}

export default function Page() {
  const [activePage, setActivePage] = useState<'dashboard' | 'command' | 'trackers' | 'settings'>('dashboard')
  const [useSampleData, setUseSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [currentDate, setCurrentDate] = useState('')

  const [briefingData, setBriefingData] = useState<any>(null)
  const [briefingLoading, setBriefingLoading] = useState(false)
  const [briefingError, setBriefingError] = useState<string | null>(null)

  const [eveningData, setEveningData] = useState<any>(null)
  const [eveningLoading, setEveningLoading] = useState(false)
  const [eveningError, setEveningError] = useState<string | null>(null)

  const [weeklyData, setWeeklyData] = useState<any>(null)
  const [weeklyLoading, setWeeklyLoading] = useState(false)
  const [weeklyError, setWeeklyError] = useState<string | null>(null)

  const [checklist, setChecklist] = useState<Record<string, boolean>>({})
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const [trackerItems, setTrackerItems] = useState<any[]>([])
  const [docCreating, setDocCreating] = useState(false)

  useEffect(() => {
    setCurrentDate(format(new Date(), 'EEEE, MMMM do, yyyy'))
    try {
      const s = localStorage.getItem('lifeos_checklist')
      let loaded: Record<string, boolean> = s ? JSON.parse(s) : {}

      // Daily reset: clear daily_ keys if date changed
      const today = new Date().toISOString().split('T')[0]
      const storedDailyDate = localStorage.getItem('lifeos_checklist_daily_date')
      if (storedDailyDate !== today) {
        const cleared: Record<string, boolean> = {}
        Object.entries(loaded).forEach(([k, v]) => {
          if (!k.startsWith('daily_')) cleared[k] = v
        })
        loaded = cleared
        localStorage.setItem('lifeos_checklist_daily_date', today)
      }

      // Weekly reset: clear weekly_ keys if week changed
      const currentWeek = getISOWeek(new Date())
      const storedWeek = localStorage.getItem('lifeos_checklist_weekly_week')
      if (storedWeek !== String(currentWeek)) {
        const cleared: Record<string, boolean> = {}
        Object.entries(loaded).forEach(([k, v]) => {
          if (!k.startsWith('weekly_')) cleared[k] = v
        })
        loaded = cleared
        localStorage.setItem('lifeos_checklist_weekly_week', String(currentWeek))
      }

      setChecklist(loaded)
      localStorage.setItem('lifeos_checklist', JSON.stringify(loaded))
    } catch {}
    try { const s = localStorage.getItem('lifeos_trackers'); if (s) setTrackerItems(JSON.parse(s)) } catch {}
    try { const s = localStorage.getItem('lifeos_chat'); if (s) setChatMessages(JSON.parse(s)) } catch {}
  }, [])

  useEffect(() => { if (Object.keys(checklist).length > 0) localStorage.setItem('lifeos_checklist', JSON.stringify(checklist)) }, [checklist])
  useEffect(() => { if (trackerItems.length > 0) localStorage.setItem('lifeos_trackers', JSON.stringify(trackerItems)) }, [trackerItems])
  useEffect(() => { if (chatMessages.length > 0) localStorage.setItem('lifeos_chat', JSON.stringify(chatMessages)) }, [chatMessages])

  const onChecklistChange = useCallback((key: string, val: boolean) => {
    setChecklist(prev => ({ ...prev, [key]: val }))
  }, [])

  useEffect(() => {
    if (useSampleData) { setBriefingData(SAMPLE_BRIEFING); setEveningData(SAMPLE_EVENING) }
  }, [useSampleData])

  const handleGenerateBriefing = useCallback(async () => {
    setBriefingLoading(true); setBriefingError(null); setActiveAgentId(DAILY_BRIEFING_AGENT)
    try {
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      const result = await callAIAgent(`Generate today's daily execution plan for ${todayStr}. Pull ALL existing calendar events for today. Review deadlines and create the structured plan. Create Google Calendar events for each new scheduled block, ensuring no conflicts with existing events. Show all existing events in the plan.`, DAILY_BRIEFING_AGENT)
      const parsed = parseAgentResponse(result)
      if (parsed) setBriefingData(parsed); else setBriefingError('Failed to parse briefing response')
    } catch { setBriefingError('Failed to generate briefing') }
    setBriefingLoading(false); setActiveAgentId(null)
  }, [])

  const handleEveningReview = useCallback(async (currentChecklist: Record<string, boolean>) => {
    setEveningLoading(true); setEveningError(null); setActiveAgentId(EVENING_REVIEW_AGENT)
    try {
      const completed = Object.entries(currentChecklist).filter(([, v]) => v).map(([k]) => k).join(', ')
      const missed = Object.entries(currentChecklist).filter(([, v]) => !v).map(([k]) => k).join(', ')
      const result = await callAIAgent(`Run evening review for today. Non-negotiables completed: ${completed || 'none'}. Missed: ${missed || 'none'}. Analyze completion and provide adjustments for tomorrow.`, EVENING_REVIEW_AGENT)
      const parsed = parseAgentResponse(result)
      if (parsed) setEveningData(parsed); else setEveningError('Failed to parse evening review response')
    } catch { setEveningError('Failed to run evening review') }
    setEveningLoading(false); setActiveAgentId(null)
  }, [])

  const handleWeeklyReview = useCallback(async () => {
    setWeeklyLoading(true); setWeeklyError(null); setActiveAgentId(WEEKLY_REVIEW_AGENT)
    try {
      const result = await callAIAgent('Generate a comprehensive weekly review covering academic progress, skill roadmap, internship pipeline, habit consistency, fitness adherence, and strategic adjustments.', WEEKLY_REVIEW_AGENT)
      const parsed = parseAgentResponse(result)
      if (parsed) setWeeklyData(parsed); else setWeeklyError('Failed to parse weekly review response')
    } catch { setWeeklyError('Failed to generate weekly review') }
    setWeeklyLoading(false); setActiveAgentId(null)
  }, [])

  const handleSendMessage = useCallback(async (message: string) => {
    const timestamp = format(new Date(), 'HH:mm')
    setChatMessages(prev => [...prev, { role: 'user', content: message, timestamp }])
    setChatLoading(true); setChatError(null); setActiveAgentId(COMMAND_CENTER_AGENT)
    try {
      const result = await callAIAgent(message, COMMAND_CENTER_AGENT)
      const parsed = parseAgentResponse(result)
      // Extract a display message from the parsed response
      const displayMessage = parsed?.message
        ?? (typeof parsed === 'string' ? parsed : '')
        ?? (result?.response?.message || '')
      setChatMessages(prev => [...prev, {
        role: 'agent',
        content: displayMessage || 'Response received.',
        data: parsed && typeof parsed === 'object' ? parsed : undefined,
        timestamp: format(new Date(), 'HH:mm')
      }])
      if (parsed && Array.isArray(parsed?.items)) {
        setTrackerItems(prev => {
          const newItems = [...prev]
          parsed.items.forEach((item: any) => { if (item?.title && !newItems.some((e: any) => e?.title === item.title)) newItems.push(item) })
          return newItems
        })
      }
    } catch {
      setChatError('Failed to send message')
      setChatMessages(prev => [...prev, { role: 'agent', content: 'Sorry, something went wrong. Please try again.', timestamp: format(new Date(), 'HH:mm') }])
    }
    setChatLoading(false); setActiveAgentId(null)
  }, [])

  const handlePlanMyDay = useCallback(async (message: string) => {
    const timestamp = format(new Date(), 'HH:mm')
    setChatMessages(prev => [...prev, { role: 'user', content: `[Plan My Day] ${message}`, timestamp }])
    setChatLoading(true); setChatError(null); setBriefingLoading(true); setBriefingError(null); setActiveAgentId(DAILY_BRIEFING_AGENT)
    try {
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      const prompt = `Today is ${todayStr}. Here are my tasks and what I need scheduled for today:\n\n${message}\n\nPull ALL existing Google Calendar events for today first. Then build my daily execution plan around these tasks, scheduling them into free slots. Create Google Calendar events for each new block. Ensure no conflicts with existing events. Send the briefing email and return the full structured plan.`
      const result = await callAIAgent(prompt, DAILY_BRIEFING_AGENT)
      const parsed = parseAgentResponse(result)
      if (parsed) {
        setBriefingData(parsed)
        setChatMessages(prev => [...prev, { role: 'agent', content: parsed?.summary ?? 'Your day has been planned. Check the Dashboard for the full execution plan.', data: { message: parsed?.summary ?? 'Day planned successfully. Your execution plan is now on the Dashboard and events have been added to Google Calendar.', category: 'daily_plan', items: [], action_taken: 'Created daily execution plan with Google Calendar events', reference_notes: `Strategic focus: ${Array.isArray(parsed?.strategic_focus) ? parsed.strategic_focus.join(', ') : 'N/A'}` }, timestamp: format(new Date(), 'HH:mm') }])
      } else {
        setBriefingError('Failed to parse the plan')
        setChatMessages(prev => [...prev, { role: 'agent', content: 'Failed to generate the plan. Please try again.', timestamp: format(new Date(), 'HH:mm') }])
      }
    } catch {
      setBriefingError('Failed to plan your day')
      setChatError('Failed to plan your day')
      setChatMessages(prev => [...prev, { role: 'agent', content: 'Something went wrong while planning your day. Please try again.', timestamp: format(new Date(), 'HH:mm') }])
    }
    setChatLoading(false); setBriefingLoading(false); setActiveAgentId(null)
  }, [])

  const handleCreateDoc = useCallback(async (title: string, content: string, category: string) => {
    setDocCreating(true); setChatError(null); setActiveAgentId(COMMAND_CENTER_AGENT)
    const timestamp = format(new Date(), 'HH:mm')
    setChatMessages(prev => [...prev, { role: 'user', content: `[Create Doc] ${title}`, timestamp }])
    try {
      const prompt = `Create a Google Document with the following details:\nTitle: ${title}\nCategory: ${category}\nContent: ${content}\n\nUse the GOOGLEDOCS_CREATE_DOCUMENT tool to create this document. Return the document link in doc_link field. Log this as a "${category}" type entry in the vault.`
      const result = await callAIAgent(prompt, COMMAND_CENTER_AGENT)
      const parsed = parseAgentResponse(result)
      const displayMessage = parsed?.message ?? 'Document created.'
      setChatMessages(prev => [...prev, {
        role: 'agent',
        content: displayMessage,
        data: parsed && typeof parsed === 'object' ? parsed : undefined,
        timestamp: format(new Date(), 'HH:mm')
      }])
      if (parsed && Array.isArray(parsed?.items)) {
        setTrackerItems(prev => {
          const newItems = [...prev]
          parsed.items.forEach((item: any) => { if (item?.title && !newItems.some((e: any) => e?.title === item.title)) newItems.push(item) })
          return newItems
        })
      }
    } catch {
      setChatError('Failed to create document')
      setChatMessages(prev => [...prev, { role: 'agent', content: 'Failed to create the Google Document. Please try again.', timestamp: format(new Date(), 'HH:mm') }])
    }
    setDocCreating(false); setActiveAgentId(null)
  }, [])

  const handleCreateDocForItem = useCallback(async (itemTitle: string) => {
    setDocCreating(true); setActiveAgentId(COMMAND_CENTER_AGENT)
    try {
      const item = trackerItems.find((i: any) => i?.title === itemTitle)
      const prompt = `Create a Google Document for an existing vault entry. Title: "${itemTitle}". Description: "${item?.description ?? itemTitle}". Category: "${item?.category ?? 'idea'}". Use the GOOGLEDOCS_CREATE_DOCUMENT tool and return the updated entry with the doc_link field populated.`
      const result = await callAIAgent(prompt, COMMAND_CENTER_AGENT)
      const parsed = parseAgentResponse(result)
      if (parsed && Array.isArray(parsed?.items) && parsed.items.length > 0) {
        const docLink = parsed.items[0]?.doc_link
        if (docLink) {
          setTrackerItems(prev => prev.map((i: any) => i?.title === itemTitle ? { ...i, doc_link: docLink } : i))
        }
      }
    } catch { /* silent fail - item still exists */ }
    setDocCreating(false); setActiveAgentId(null)
  }, [trackerItems])

  const dailyCompleted = Object.entries(checklist).filter(([k, v]) => k.startsWith('daily_') && v).length
  const weeklyCompleted = Object.entries(checklist).filter(([k, v]) => k.startsWith('weekly_') && v).length

  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
    { key: 'command' as const, label: 'Command Center', icon: FiMessageSquare },
    { key: 'trackers' as const, label: 'Trackers', icon: FiList },
    { key: 'settings' as const, label: 'Settings', icon: FiSettings },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        <aside className="w-[250px] bg-card border-r border-border/30 flex flex-col flex-shrink-0">
          <div className="p-6 pb-4">
            <h1 className="font-serif text-2xl font-semibold tracking-[0.01em]">Life OS</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Strategic Execution System</p>
          </div>
          <nav className="flex-1 px-3 space-y-1">
            {navItems.map(item => {
              const Icon = item.icon
              const isActive = activePage === item.key
              return (
                <button key={item.key} onClick={() => setActivePage(item.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary text-foreground'}`}>
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>
          <div className="p-4 border-t border-border/30">
            <h4 className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 font-medium">Agents</h4>
            <div className="space-y-1.5">
              {AGENTS.map(agent => (
                <div key={agent.id} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] text-muted-foreground truncate">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border/30 bg-card px-6 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground">{currentDate}</p>
              <Badge className="bg-accent text-accent-foreground">Daily: {dailyCompleted}/7 | Weekly: {weeklyCompleted}/2</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sample Data</span>
              <Switch checked={useSampleData} onCheckedChange={setUseSampleData} />
            </div>
          </header>
          <main className="flex-1 overflow-hidden">
            {activePage === 'dashboard' && (
              <DashboardSection briefingData={useSampleData ? SAMPLE_BRIEFING : briefingData} briefingLoading={briefingLoading} briefingError={briefingError} onGenerateBriefing={handleGenerateBriefing} eveningData={useSampleData ? SAMPLE_EVENING : eveningData} eveningLoading={eveningLoading} eveningError={eveningError} onRunEveningReview={handleEveningReview} weeklyData={weeklyData} weeklyLoading={weeklyLoading} weeklyError={weeklyError} onGenerateWeeklyReview={handleWeeklyReview} checklist={checklist} onChecklistChange={onChecklistChange} useSampleData={useSampleData} />
            )}
            {activePage === 'command' && (
              <CommandCenterSection chatMessages={chatMessages} onSendMessage={handleSendMessage} onPlanMyDay={handlePlanMyDay} onCreateDoc={handleCreateDoc} loading={chatLoading} planLoading={briefingLoading} docCreating={docCreating} error={chatError} useSampleData={useSampleData} />
            )}
            {activePage === 'trackers' && (
              <TrackersSection items={trackerItems} useSampleData={useSampleData} onCreateDoc={handleCreateDoc} onCreateDocForItem={handleCreateDocForItem} docCreating={docCreating} />
            )}
            {activePage === 'settings' && (
              <SettingsSection useSampleData={useSampleData} />
            )}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
