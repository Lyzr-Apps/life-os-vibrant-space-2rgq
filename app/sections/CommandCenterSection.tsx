'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { FiSend, FiChevronDown, FiChevronUp, FiMessageSquare, FiExternalLink, FiCalendar } from 'react-icons/fi'

interface CommandItem {
  type?: string
  title?: string
  subject?: string
  deadline?: string
  estimated_time?: string
  priority?: string
  status?: string
  description?: string
  category?: string
  date_logged?: string
  doc_link?: string
  distribution?: { day: string; task: string; duration: string }[]
}

interface CommandResponse {
  message?: string
  category?: string
  items?: CommandItem[]
  action_taken?: string
  reference_notes?: string
}

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  data?: CommandResponse
  timestamp: string
}

interface CommandCenterSectionProps {
  chatMessages: ChatMessage[]
  onSendMessage: (message: string) => void
  onPlanMyDay: (message: string) => void
  loading: boolean
  planLoading: boolean
  error: string | null
  useSampleData: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{line}</p>
      })}
    </div>
  )
}

function priorityColor(priority?: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high' || p === 'urgent') return 'bg-destructive text-destructive-foreground'
  if (p === 'medium') return 'bg-accent text-accent-foreground'
  return 'bg-secondary text-secondary-foreground'
}

function statusColor(status?: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'completed' || s === 'done') return 'bg-green-600 text-white'
  if (s === 'in-progress' || s === 'in progress') return 'bg-amber-500 text-white'
  return 'bg-muted text-muted-foreground'
}

export default function CommandCenterSection(props: CommandCenterSectionProps) {
  const { chatMessages, onSendMessage, onPlanMyDay, loading, planLoading, error, useSampleData } = props
  const [input, setInput] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)
  const isAnyLoading = loading || planLoading

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chatMessages])

  const handleSend = () => {
    const msg = input.trim()
    if (!msg || isAnyLoading) return
    setInput('')
    onSendMessage(msg)
  }

  const handlePlan = () => {
    const msg = input.trim()
    if (!msg || isAnyLoading) return
    setInput('')
    onPlanMyDay(msg)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const recentItems = chatMessages
    .filter(m => m.role === 'agent' && m.data?.items)
    .flatMap(m => Array.isArray(m.data?.items) ? m.data.items : [])
    .slice(-10)

  const recentAssignments = recentItems.filter(i => i?.type?.toLowerCase() === 'assignment').slice(-5)
  const recentIdeas = recentItems.filter(i => i?.type?.toLowerCase() === 'idea').slice(-5)
  const recentInternships = recentItems.filter(i => i?.type?.toLowerCase() === 'internship').slice(-5)

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatMessages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-muted-foreground max-w-sm">
                <FiMessageSquare className="mx-auto mb-3 w-10 h-10 opacity-30" />
                <p className="text-sm font-medium mb-2">Command Center</p>
                <p className="text-xs opacity-80 mb-3">Tell me your tasks for today and hit "Plan My Day" to build your schedule with Google Calendar integration. Or use "Send" to log assignments, ideas, and more.</p>
                <div className="text-xs opacity-60 space-y-1">
                  <p>Plan: "Studied physics and math, need to do English essay, Python practice, basketball at 6pm"</p>
                  <p>Log: "Log assignment: Math homework due Friday, 2 hours, high priority"</p>
                </div>
              </div>
            </div>
          )}
          {chatMessages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border/30 shadow-sm'}`}>
                {msg.role === 'user' ? (
                  <p className="text-sm">{msg.content}</p>
                ) : (
                  <div className="space-y-3">
                    {msg.data?.category && <Badge variant="outline" className="text-xs mb-1">{msg.data.category}</Badge>}
                    {msg.data?.message && <div className="text-sm">{renderMarkdown(msg.data.message)}</div>}
                    {Array.isArray(msg.data?.items) && msg.data.items.length > 0 && (
                      <div className="space-y-2 mt-2">
                        {msg.data.items.map((item, i) => (
                          <div key={i} className="bg-secondary/50 rounded-md p-3 space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              {item?.type && <Badge variant="outline" className="text-xs">{item.type}</Badge>}
                              {item?.priority && <Badge className={`text-xs ${priorityColor(item.priority)}`}>{item.priority}</Badge>}
                              {item?.status && <Badge className={`text-xs ${statusColor(item.status)}`}>{item.status}</Badge>}
                            </div>
                            <p className="text-sm font-medium">{item?.title ?? ''}</p>
                            {item?.subject && <p className="text-xs text-muted-foreground">Subject: {item.subject}</p>}
                            {item?.deadline && <p className="text-xs text-muted-foreground">Deadline: {item.deadline}</p>}
                            {item?.estimated_time && <p className="text-xs text-muted-foreground">Est. Time: {item.estimated_time}</p>}
                            {item?.description && <p className="text-sm mt-1">{item.description}</p>}
                            {item?.category && <p className="text-xs text-muted-foreground">Category: {item.category}</p>}
                            {item?.date_logged && <p className="text-xs text-muted-foreground">Logged: {item.date_logged}</p>}
                            {item?.doc_link && (
                              <a href={item.doc_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline mt-1">
                                <FiExternalLink className="w-3 h-3" /> View in Google Docs
                              </a>
                            )}
                            {Array.isArray(item?.distribution) && item.distribution.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs font-medium mb-1">Distribution Plan:</p>
                                <table className="w-full text-xs">
                                  <thead><tr className="border-b border-border/30"><th className="text-left py-0.5 pr-2">Day</th><th className="text-left py-0.5 pr-2">Task</th><th className="text-left py-0.5">Duration</th></tr></thead>
                                  <tbody>{item.distribution.map((d, di) => <tr key={di} className="border-b border-border/10"><td className="py-0.5 pr-2">{d?.day ?? ''}</td><td className="py-0.5 pr-2">{d?.task ?? ''}</td><td className="py-0.5">{d?.duration ?? ''}</td></tr>)}</tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.data?.action_taken && <p className="text-xs text-muted-foreground mt-2">Action: {msg.data.action_taken}</p>}
                    {msg.data?.reference_notes && <p className="text-xs text-muted-foreground">Notes: {msg.data.reference_notes}</p>}
                    {(!msg.data || (!msg.data.message && !(Array.isArray(msg.data.items) && msg.data.items.length > 0))) && msg.content && <p className="text-sm">{renderMarkdown(msg.content)}</p>}
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground mt-1 opacity-50">{msg.timestamp}</p>
              </div>
            </div>
          ))}
          {isAnyLoading && (
            <div className="flex justify-start">
              <div className="bg-card border border-border/30 shadow-sm rounded-lg p-3 max-w-[60%]">
                <div className="space-y-2">
                  {planLoading && <p className="text-xs text-accent font-medium flex items-center gap-1.5"><FiCalendar className="w-3 h-3 animate-pulse" /> Building your daily plan and creating calendar events...</p>}
                  {loading && !planLoading && <p className="text-xs text-muted-foreground">Processing...</p>}
                  <Skeleton className="h-3 w-48" /><Skeleton className="h-3 w-32" />
                </div>
              </div>
            </div>
          )}
          {error && <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{error}</div>}
        </div>

        {/* Input Area */}
        <div className="border-t border-border/30 p-4 bg-card">
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tell me your tasks for today, or log an assignment/idea..."
              className="min-h-[44px] max-h-[120px] resize-none text-sm"
              rows={1}
            />
            <Button onClick={handlePlan} disabled={isAnyLoading || !input.trim()} className="bg-accent text-accent-foreground hover:bg-accent/90 px-4 h-[44px] flex items-center gap-1.5" title="Plan My Day - sends tasks to the Daily Briefing Agent, builds your schedule, and creates Google Calendar events">
              <FiCalendar className="w-4 h-4" />
              <span className="text-xs font-medium hidden sm:inline">{planLoading ? 'Planning...' : 'Plan My Day'}</span>
            </Button>
            <Button onClick={handleSend} disabled={isAnyLoading || !input.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 h-[44px]" title="Send to Command Center Agent for logging and queries">
              <FiSend className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 opacity-60">Use "Plan My Day" to build your schedule with calendar integration, or "Send" to log items and ask questions.</p>
        </div>
      </div>

      {/* Side Panel */}
      <div className={`border-l border-border/30 bg-card transition-all duration-200 ${sidebarOpen ? 'w-64' : 'w-10'}`}>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full p-2 text-center text-muted-foreground hover:text-foreground">
          {sidebarOpen ? <FiChevronDown className="mx-auto w-4 h-4 rotate-90" /> : <FiChevronUp className="mx-auto w-4 h-4 rotate-90" />}
        </button>
        {sidebarOpen && (
          <ScrollArea className="h-[calc(100vh-120px)]">
            <div className="p-3 space-y-4">
              <h3 className="font-serif text-sm font-semibold">Recent Entries</h3>
              {recentAssignments.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-1.5">Assignments</h4>
                  <div className="space-y-1">{recentAssignments.map((a, i) => (
                    <div key={i} className="bg-secondary/50 rounded p-2 text-xs">
                      <p className="font-medium">{a?.title ?? ''}</p>
                      {a?.subject && <p className="text-muted-foreground">{a.subject}</p>}
                    </div>
                  ))}</div>
                </div>
              )}
              {recentIdeas.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-1.5">Ideas</h4>
                  <div className="space-y-1">{recentIdeas.map((a, i) => (
                    <div key={i} className="bg-secondary/50 rounded p-2 text-xs">
                      <p className="font-medium">{a?.title ?? ''}</p>
                      {a?.category && <Badge variant="outline" className="text-[10px] mt-0.5">{a.category}</Badge>}
                    </div>
                  ))}</div>
                </div>
              )}
              {recentInternships.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-1.5">Internships</h4>
                  <div className="space-y-1">{recentInternships.map((a, i) => (
                    <div key={i} className="bg-secondary/50 rounded p-2 text-xs">
                      <p className="font-medium">{a?.title ?? ''}</p>
                      {a?.status && <Badge variant="outline" className="text-[10px] mt-0.5">{a.status}</Badge>}
                    </div>
                  ))}</div>
                </div>
              )}
              {recentItems.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">No entries yet. Log items via the chat.</p>
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
