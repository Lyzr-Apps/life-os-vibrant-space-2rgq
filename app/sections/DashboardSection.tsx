'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { FiTarget, FiActivity, FiChevronDown, FiChevronUp, FiCheck, FiX, FiCalendar, FiBookOpen, FiTrendingUp, FiStar, FiSun, FiMoon } from 'react-icons/fi'

interface DailyBriefingData {
  strategic_focus?: string[]
  academic_blocks?: { subject: string; time: string; task: string; duration: string; calendar_event_created?: boolean }[]
  skill_block?: { focus: string; time: string; tasks: string[]; calendar_event_created?: boolean }
  fitness_block?: { activity: string; time: string; details: string; calendar_event_created?: boolean }
  financial_block?: { focus: string; time: string; tasks: string[]; calendar_event_created?: boolean }
  reflection_prompt?: string
  email_status?: string
  calendar_events?: { title: string; time: string; source?: string }[]
  summary?: string
}

interface EveningReviewData {
  date?: string
  completion_percentage?: number
  non_negotiables?: { habit: string; status: string; notes: string }[]
  tasks_completed?: string[]
  tasks_missed?: string[]
  adjustment_notes?: string[]
  tomorrow_priorities?: string[]
  summary?: string
}

interface WeeklyReviewData {
  week_of?: string
  overall_score?: number
  academic_progress?: { subjects: { name: string; coverage: string; status: string; gaps: string }[]; exam_countdowns: { exam: string; days_remaining: number; readiness: string }[] }
  skill_roadmap?: { areas: { skill: string; progress: string; target: string; status: string }[] }
  internship_pipeline?: { applications: { company: string; role: string; status: string; follow_up: string }[]; total_sent: number; responses: number }
  habit_consistency?: { overall_percentage: number; habits: { habit: string; days_completed: number; total_days: number; percentage: number }[] }
  fitness_adherence?: { basketball_sessions: number; exercise_sessions: number; avg_daily_steps: number; summary: string }
  strategic_adjustments?: string[]
  summary?: string
}

interface DashboardSectionProps {
  briefingData: DailyBriefingData | null
  briefingLoading: boolean
  briefingError: string | null
  onGenerateBriefing: () => void
  eveningData: EveningReviewData | null
  eveningLoading: boolean
  eveningError: string | null
  onRunEveningReview: (checklist: Record<string, boolean>) => void
  weeklyData: WeeklyReviewData | null
  weeklyLoading: boolean
  weeklyError: string | null
  onGenerateWeeklyReview: () => void
  checklist: Record<string, boolean>
  onChecklistChange: (key: string, val: boolean) => void
  useSampleData: boolean
}

const DAILY_NON_NEGOTIABLES = [
  { key: 'daily_sleep', label: 'Sleep (10:30pm-6am)' },
  { key: 'daily_exercise', label: 'Exercise' },
  { key: 'daily_water', label: 'Water (3L)' },
  { key: 'daily_reading', label: 'Reading (30min)' },
  { key: 'daily_meditation', label: 'Meditation (10min)' },
  { key: 'daily_school_review', label: 'School Review' },
  { key: 'daily_assignments', label: 'Assignments' },
]

const WEEKLY_NON_NEGOTIABLES = [
  { key: 'weekly_lesson_priming', label: 'Lesson Priming' },
  { key: 'weekly_clean_meal_prep', label: 'Clean Meal Prep' },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{line}</p>
      })}
    </div>
  )
}

export default function DashboardSection(props: DashboardSectionProps) {
  const { briefingData, briefingLoading, briefingError, onGenerateBriefing, eveningData, eveningLoading, eveningError, onRunEveningReview, weeklyData, weeklyLoading, weeklyError, onGenerateWeeklyReview, checklist, onChecklistChange, useSampleData } = props
  const [eveningExpanded, setEveningExpanded] = useState(false)
  const [weeklyExpanded, setWeeklyExpanded] = useState(false)

  const dailyCompleted = DAILY_NON_NEGOTIABLES.filter(item => checklist[item.key]).length
  const weeklyCompleted = WEEKLY_NON_NEGOTIABLES.filter(item => checklist[item.key]).length
  const data = briefingData

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - 60% */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="font-serif text-xl font-semibold tracking-[0.01em]">Today's Execution Plan</CardTitle>
                <Button onClick={onGenerateBriefing} disabled={briefingLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {briefingLoading ? <><FiSun className="mr-2 animate-spin" /> Generating...</> : <><FiSun className="mr-2" /> Generate Briefing</>}
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                {briefingError && <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{briefingError}</div>}
                {briefingLoading && !data && (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                )}
                {!data && !briefingLoading && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiSun className="mx-auto mb-3 w-8 h-8 opacity-40" />
                    <p>No briefing generated yet. Click "Generate Briefing" to create your daily execution plan.</p>
                  </div>
                )}
                {data && (
                  <>
                    {/* Strategic Focus */}
                    {Array.isArray(data?.strategic_focus) && data.strategic_focus.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiTarget className="w-3.5 h-3.5" /> Strategic Focus</h4>
                        <div className="flex flex-wrap gap-2">
                          {data.strategic_focus.map((f, i) => <Badge key={i} className="bg-primary text-primary-foreground">{f}</Badge>)}
                        </div>
                      </div>
                    )}
                    <Separator />
                    {/* Academic Blocks */}
                    {Array.isArray(data?.academic_blocks) && data.academic_blocks.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiBookOpen className="w-3.5 h-3.5" /> Academic Blocks</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead><tr className="border-b border-border/50"><th className="text-left py-1.5 pr-3 font-medium">Subject</th><th className="text-left py-1.5 pr-3 font-medium">Time</th><th className="text-left py-1.5 pr-3 font-medium">Task</th><th className="text-left py-1.5 pr-3 font-medium">Duration</th><th className="text-left py-1.5 font-medium">Cal</th></tr></thead>
                            <tbody>
                              {data.academic_blocks.map((b, i) => (
                                <tr key={i} className="border-b border-border/20">
                                  <td className="py-1.5 pr-3">{b?.subject ?? ''}</td>
                                  <td className="py-1.5 pr-3 text-muted-foreground">{b?.time ?? ''}</td>
                                  <td className="py-1.5 pr-3">{b?.task ?? ''}</td>
                                  <td className="py-1.5 pr-3 text-muted-foreground">{b?.duration ?? ''}</td>
                                  <td className="py-1.5">{b?.calendar_event_created && <span className="inline-flex items-center gap-0.5 text-green-600"><FiCalendar className="w-3 h-3" /><FiCheck className="w-3 h-3" /></span>}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    {/* Skill Block */}
                    {data?.skill_block && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiTrendingUp className="w-3.5 h-3.5" /> Skill Development</h4>
                        <div className="bg-secondary/50 rounded-md p-3">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{data.skill_block.focus ?? ''} <span className="text-muted-foreground font-normal">at {data.skill_block.time ?? ''}</span></p>
                            {data.skill_block.calendar_event_created && <span className="inline-flex items-center gap-0.5 text-green-600"><FiCalendar className="w-3 h-3" /><FiCheck className="w-3 h-3" /></span>}
                          </div>
                          {Array.isArray(data.skill_block.tasks) && <ul className="mt-2 space-y-1">{data.skill_block.tasks.map((t, i) => <li key={i} className="text-sm ml-4 list-disc">{t}</li>)}</ul>}
                        </div>
                      </div>
                    )}
                    {/* Fitness Block */}
                    {data?.fitness_block && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiActivity className="w-3.5 h-3.5" /> Fitness</h4>
                        <div className="bg-secondary/50 rounded-md p-3">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{data.fitness_block.activity ?? ''} <span className="text-muted-foreground font-normal">at {data.fitness_block.time ?? ''}</span></p>
                            {data.fitness_block.calendar_event_created && <span className="inline-flex items-center gap-0.5 text-green-600"><FiCalendar className="w-3 h-3" /><FiCheck className="w-3 h-3" /></span>}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{data.fitness_block.details ?? ''}</p>
                        </div>
                      </div>
                    )}
                    {/* Financial Block */}
                    {data?.financial_block && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiTrendingUp className="w-3.5 h-3.5" /> Financial</h4>
                        <div className="bg-secondary/50 rounded-md p-3">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{data.financial_block.focus ?? ''} <span className="text-muted-foreground font-normal">at {data.financial_block.time ?? ''}</span></p>
                            {data.financial_block.calendar_event_created && <span className="inline-flex items-center gap-0.5 text-green-600"><FiCalendar className="w-3 h-3" /><FiCheck className="w-3 h-3" /></span>}
                          </div>
                          {Array.isArray(data.financial_block.tasks) && <ul className="mt-2 space-y-1">{data.financial_block.tasks.map((t, i) => <li key={i} className="text-sm ml-4 list-disc">{t}</li>)}</ul>}
                        </div>
                      </div>
                    )}
                    {/* Calendar Events */}
                    {Array.isArray(data?.calendar_events) && data.calendar_events.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5" /> Calendar Events</h4>
                        <div className="space-y-1.5">
                          {data.calendar_events.map((ev, i) => (
                            <div key={i} className="flex items-center justify-between bg-secondary/50 rounded-md px-3 py-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{ev?.title ?? ''}</span>
                                {ev?.source === 'created' && <Badge className="bg-accent text-accent-foreground text-[10px] px-1.5 py-0">New</Badge>}
                                {ev?.source === 'existing' && <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground">Existing</Badge>}
                              </div>
                              <span className="text-xs text-muted-foreground">{ev?.time ?? ''}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Reflection Prompt */}
                    {data?.reflection_prompt && (
                      <div className="border-l-4 border-accent bg-accent/10 p-4 rounded-r-md">
                        <p className="text-sm font-serif italic leading-relaxed">{data.reflection_prompt}</p>
                      </div>
                    )}
                    {/* Email Status */}
                    {data?.email_status && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground"><FiCheck className="w-4 h-4 text-green-600" /> Email: {data.email_status}</div>
                    )}
                    {/* Summary */}
                    {data?.summary && <div className="text-sm text-muted-foreground">{renderMarkdown(data.summary)}</div>}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Evening Review */}
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="flex flex-row items-center justify-between pb-3 cursor-pointer" onClick={() => setEveningExpanded(!eveningExpanded)}>
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiMoon className="w-4 h-4" /> Evening Review</CardTitle>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={(e) => { e.stopPropagation(); onRunEveningReview(checklist) }} disabled={eveningLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {eveningLoading ? 'Running...' : 'Run Review'}
                  </Button>
                  {eveningExpanded ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </CardHeader>
              {eveningExpanded && (
                <CardContent className="space-y-4">
                  {eveningError && <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{eveningError}</div>}
                  {eveningLoading && <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>}
                  {!eveningData && !eveningLoading && <p className="text-sm text-muted-foreground text-center py-4">Click "Run Review" to analyze your day.</p>}
                  {eveningData && (
                    <>
                      <div className="flex items-center gap-4">
                        <Badge className="bg-accent text-accent-foreground text-lg px-3 py-1">{eveningData.completion_percentage ?? 0}%</Badge>
                        <span className="text-sm text-muted-foreground">{eveningData.date ?? ''}</span>
                      </div>
                      {Array.isArray(eveningData.non_negotiables) && eveningData.non_negotiables.length > 0 && (
                        <div className="space-y-1">{eveningData.non_negotiables.map((h, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            {h?.status?.toLowerCase() === 'completed' || h?.status?.toLowerCase() === 'done' ? <FiCheck className="w-4 h-4 text-green-600 flex-shrink-0" /> : <FiX className="w-4 h-4 text-destructive flex-shrink-0" />}
                            <span className="font-medium">{h?.habit ?? ''}</span>
                            {h?.notes && <span className="text-muted-foreground">- {h.notes}</span>}
                          </div>
                        ))}</div>
                      )}
                      {Array.isArray(eveningData.tasks_completed) && eveningData.tasks_completed.length > 0 && <div><h4 className="text-sm font-medium mb-1">Completed</h4><ul className="space-y-0.5">{eveningData.tasks_completed.map((t, i) => <li key={i} className="text-sm text-green-700 ml-4 list-disc">{t}</li>)}</ul></div>}
                      {Array.isArray(eveningData.tasks_missed) && eveningData.tasks_missed.length > 0 && <div><h4 className="text-sm font-medium mb-1">Missed</h4><ul className="space-y-0.5">{eveningData.tasks_missed.map((t, i) => <li key={i} className="text-sm text-destructive ml-4 list-disc">{t}</li>)}</ul></div>}
                      {Array.isArray(eveningData.adjustment_notes) && eveningData.adjustment_notes.length > 0 && <div><h4 className="text-sm font-medium mb-1">Adjustments</h4><ul className="space-y-0.5">{eveningData.adjustment_notes.map((t, i) => <li key={i} className="text-sm ml-4 list-disc">{t}</li>)}</ul></div>}
                      {Array.isArray(eveningData.tomorrow_priorities) && eveningData.tomorrow_priorities.length > 0 && <div><h4 className="text-sm font-medium mb-1">Tomorrow's Priorities</h4><ul className="space-y-0.5">{eveningData.tomorrow_priorities.map((t, i) => <li key={i} className="text-sm ml-4 list-decimal">{t}</li>)}</ul></div>}
                      {eveningData.summary && <div className="text-sm">{renderMarkdown(eveningData.summary)}</div>}
                    </>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Weekly Review */}
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="flex flex-row items-center justify-between pb-3 cursor-pointer" onClick={() => setWeeklyExpanded(!weeklyExpanded)}>
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiStar className="w-4 h-4" /> Weekly Review</CardTitle>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={(e) => { e.stopPropagation(); onGenerateWeeklyReview() }} disabled={weeklyLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {weeklyLoading ? 'Generating...' : 'Generate Review'}
                  </Button>
                  {weeklyExpanded ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </CardHeader>
              {weeklyExpanded && (
                <CardContent className="space-y-4">
                  {weeklyError && <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{weeklyError}</div>}
                  {weeklyLoading && <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>}
                  {!weeklyData && !weeklyLoading && <p className="text-sm text-muted-foreground text-center py-4">Click "Generate Review" to see your weekly summary.</p>}
                  {weeklyData && (
                    <>
                      <div className="flex items-center gap-4">
                        <Badge className="bg-accent text-accent-foreground text-lg px-3 py-1">Score: {weeklyData.overall_score ?? 0}/10</Badge>
                        <span className="text-sm text-muted-foreground">Week of {weeklyData.week_of ?? ''}</span>
                      </div>
                      {weeklyData.academic_progress && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Academic Progress</h4>
                          {Array.isArray(weeklyData.academic_progress.subjects) && (
                            <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/50"><th className="text-left py-1 pr-2 font-medium">Subject</th><th className="text-left py-1 pr-2 font-medium">Coverage</th><th className="text-left py-1 pr-2 font-medium">Status</th><th className="text-left py-1 font-medium">Gaps</th></tr></thead><tbody>{weeklyData.academic_progress.subjects.map((s, i) => <tr key={i} className="border-b border-border/20"><td className="py-1 pr-2">{s?.name ?? ''}</td><td className="py-1 pr-2">{s?.coverage ?? ''}</td><td className="py-1 pr-2"><Badge variant="secondary" className="text-xs">{s?.status ?? ''}</Badge></td><td className="py-1 text-muted-foreground">{s?.gaps ?? ''}</td></tr>)}</tbody></table></div>
                          )}
                          {Array.isArray(weeklyData.academic_progress.exam_countdowns) && weeklyData.academic_progress.exam_countdowns.length > 0 && (
                            <div className="mt-2 space-y-1">{weeklyData.academic_progress.exam_countdowns.map((e, i) => <div key={i} className="flex items-center gap-2 text-sm"><Badge variant="outline" className="text-xs">{e?.days_remaining ?? 0}d</Badge><span>{e?.exam ?? ''}</span><span className="text-muted-foreground">({e?.readiness ?? ''})</span></div>)}</div>
                          )}
                        </div>
                      )}
                      {Array.isArray(weeklyData.skill_roadmap?.areas) && weeklyData.skill_roadmap.areas.length > 0 && (
                        <div><h4 className="text-sm font-medium mb-2">Skill Roadmap</h4><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/50"><th className="text-left py-1 pr-2 font-medium">Skill</th><th className="text-left py-1 pr-2 font-medium">Progress</th><th className="text-left py-1 pr-2 font-medium">Target</th><th className="text-left py-1 font-medium">Status</th></tr></thead><tbody>{weeklyData.skill_roadmap.areas.map((a, i) => <tr key={i} className="border-b border-border/20"><td className="py-1 pr-2">{a?.skill ?? ''}</td><td className="py-1 pr-2">{a?.progress ?? ''}</td><td className="py-1 pr-2">{a?.target ?? ''}</td><td className="py-1"><Badge variant="secondary" className="text-xs">{a?.status ?? ''}</Badge></td></tr>)}</tbody></table></div></div>
                      )}
                      {weeklyData.internship_pipeline && (
                        <div><h4 className="text-sm font-medium mb-2">Internship Pipeline</h4><div className="flex gap-4 mb-2"><span className="text-sm">Sent: <strong>{weeklyData.internship_pipeline.total_sent ?? 0}</strong></span><span className="text-sm">Responses: <strong>{weeklyData.internship_pipeline.responses ?? 0}</strong></span></div>{Array.isArray(weeklyData.internship_pipeline.applications) && weeklyData.internship_pipeline.applications.map((a, i) => <div key={i} className="bg-secondary/50 rounded-md p-2 mb-1 text-sm flex items-center justify-between"><span><strong>{a?.company ?? ''}</strong> - {a?.role ?? ''}</span><Badge variant="outline" className="text-xs">{a?.status ?? ''}</Badge></div>)}</div>
                      )}
                      {weeklyData.habit_consistency && (
                        <div><h4 className="text-sm font-medium mb-2">Habit Consistency ({weeklyData.habit_consistency.overall_percentage ?? 0}%)</h4>{Array.isArray(weeklyData.habit_consistency.habits) && weeklyData.habit_consistency.habits.map((h, i) => <div key={i} className="flex items-center justify-between text-sm py-0.5"><span>{h?.habit ?? ''}</span><span className="text-muted-foreground">{h?.days_completed ?? 0}/{h?.total_days ?? 7} ({h?.percentage ?? 0}%)</span></div>)}</div>
                      )}
                      {weeklyData.fitness_adherence && (
                        <div><h4 className="text-sm font-medium mb-2">Fitness</h4><div className="grid grid-cols-3 gap-2 text-sm"><div className="bg-secondary/50 rounded-md p-2 text-center"><p className="text-lg font-semibold">{weeklyData.fitness_adherence.basketball_sessions ?? 0}</p><p className="text-xs text-muted-foreground">Basketball</p></div><div className="bg-secondary/50 rounded-md p-2 text-center"><p className="text-lg font-semibold">{weeklyData.fitness_adherence.exercise_sessions ?? 0}</p><p className="text-xs text-muted-foreground">Exercise</p></div><div className="bg-secondary/50 rounded-md p-2 text-center"><p className="text-lg font-semibold">{weeklyData.fitness_adherence.avg_daily_steps ?? 0}</p><p className="text-xs text-muted-foreground">Avg Steps</p></div></div><p className="text-sm text-muted-foreground mt-1">{weeklyData.fitness_adherence.summary ?? ''}</p></div>
                      )}
                      {Array.isArray(weeklyData.strategic_adjustments) && weeklyData.strategic_adjustments.length > 0 && <div><h4 className="text-sm font-medium mb-1">Strategic Adjustments</h4><ul className="space-y-0.5">{weeklyData.strategic_adjustments.map((s, i) => <li key={i} className="text-sm ml-4 list-disc">{s}</li>)}</ul></div>}
                      {weeklyData.summary && <div className="text-sm">{renderMarkdown(weeklyData.summary)}</div>}
                    </>
                  )}
                </CardContent>
              )}
            </Card>
          </div>

          {/* Right Column - 40% */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Non-Negotiables */}
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center justify-between">
                  Daily Non-Negotiables
                  <Badge className="bg-accent text-accent-foreground">{dailyCompleted}/7 Daily</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2.5">
                  {DAILY_NON_NEGOTIABLES.map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <span className="text-sm">{item.label}</span>
                      <Switch checked={checklist[item.key] ?? false} onCheckedChange={(v) => onChecklistChange(item.key, v)} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Weekly Non-Negotiables */}
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center justify-between">
                  Weekly Non-Negotiables
                  <Badge className="bg-accent text-accent-foreground">{weeklyCompleted}/2 Weekly</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2.5">
                  {WEEKLY_NON_NEGOTIABLES.map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <span className="text-sm">{item.label}</span>
                      <Switch checked={checklist[item.key] ?? false} onCheckedChange={(v) => onChecklistChange(item.key, v)} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em]">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary/50 rounded-md p-3 text-center">
                    <p className="text-2xl font-semibold text-primary">{dailyCompleted}/7</p>
                    <p className="text-xs text-muted-foreground">Daily</p>
                  </div>
                  <div className="bg-secondary/50 rounded-md p-3 text-center">
                    <p className="text-2xl font-semibold text-accent">{weeklyCompleted}/2</p>
                    <p className="text-xs text-muted-foreground">Weekly</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}
