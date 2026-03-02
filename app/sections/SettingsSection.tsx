'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { cronToHuman, getScheduleLogs, pauseSchedule, resumeSchedule, listSchedules, updateScheduleMessage } from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'
import { FiCalendar, FiMail, FiClock, FiCheck, FiDatabase, FiPlay, FiPause } from 'react-icons/fi'

const SCHEDULE_ID_INIT = '69a57f1125d4d77f73300f0b'
const RAG_ID = '69a57e9cf572c99c0ffc136f'

interface SettingsSectionProps {
  useSampleData: boolean
}

export default function SettingsSection(props: SettingsSectionProps) {
  const { useSampleData } = props
  const [email, setEmail] = useState('')
  const [emailSaved, setEmailSaved] = useState(false)
  const [scheduleId, setScheduleId] = useState(SCHEDULE_ID_INIT)
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [toggleLoading, setToggleLoading] = useState(false)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [emailUpdateLoading, setEmailUpdateLoading] = useState(false)
  const [emailUpdateStatus, setEmailUpdateStatus] = useState<string | null>(null)

  useEffect(() => {
    const savedEmail = localStorage.getItem('lifeos_email')
    if (savedEmail) {
      setEmail(savedEmail)
      setEmailSaved(true)
    }
    loadSchedule()
    loadLogs()
  }, [])

  const loadSchedule = async () => {
    setScheduleLoading(true)
    setScheduleError(null)
    try {
      const result = await listSchedules()
      if (result.success) {
        const found = result.schedules.find(s => s.id === scheduleId)
        if (found) {
          setSchedule(found)
        } else if (result.schedules.length > 0) {
          setSchedule(result.schedules[0])
          setScheduleId(result.schedules[0].id)
        }
      } else {
        setScheduleError(result.error ?? 'Failed to load schedule')
      }
    } catch (err) {
      setScheduleError('Failed to load schedule')
    }
    setScheduleLoading(false)
  }

  const loadLogs = async () => {
    setLogsLoading(true)
    try {
      const result = await getScheduleLogs(scheduleId, { limit: 5 })
      if (result.success) {
        setLogs(result.executions)
      }
    } catch {}
    setLogsLoading(false)
  }

  const handleToggleSchedule = async () => {
    if (!schedule) return
    setToggleLoading(true)
    setScheduleError(null)
    try {
      if (schedule.is_active) {
        await pauseSchedule(schedule.id)
      } else {
        await resumeSchedule(schedule.id)
      }
      await loadSchedule()
    } catch (err) {
      setScheduleError('Failed to toggle schedule')
    }
    setToggleLoading(false)
  }

  const handleSaveEmail = async () => {
    if (!email.trim()) return
    localStorage.setItem('lifeos_email', email)
    setEmailSaved(true)

    setEmailUpdateLoading(true)
    setEmailUpdateStatus(null)
    try {
      const baseMsg = "Generate today's daily execution plan. Pull calendar events, review deadlines, and create the structured plan."
      const result = await updateScheduleMessage(scheduleId, `${baseMsg}\n\nRecipient email: ${email}`)
      if (result.success && result.newScheduleId) {
        setScheduleId(result.newScheduleId)
        setEmailUpdateStatus('Email saved and schedule updated')
        await loadSchedule()
      } else {
        setEmailUpdateStatus('Email saved locally. Schedule update: ' + (result.error ?? 'failed'))
      }
    } catch {
      setEmailUpdateStatus('Email saved locally. Schedule update failed.')
    }
    setEmailUpdateLoading(false)
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <h2 className="font-serif text-2xl font-semibold tracking-[0.01em]">Settings</h2>

        {/* Email Configuration */}
        <Card className="bg-card shadow-sm border border-border/30">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiMail className="w-4 h-4" /> Email Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="email" className="text-sm">Daily Briefing Recipient Email</Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailSaved(false); setEmailUpdateStatus(null) }}
                  className="flex-1"
                />
                <Button onClick={handleSaveEmail} disabled={!email.trim() || emailUpdateLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {emailUpdateLoading ? 'Saving...' : 'Save'}
                </Button>
              </div>
              {emailSaved && !emailUpdateLoading && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><FiCheck className="w-3 h-3" /> {emailUpdateStatus ?? 'Email saved'}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Integration Status */}
        <Card className="bg-card shadow-sm border border-border/30">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiCalendar className="w-4 h-4" /> Integration Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span className="text-sm">Google Calendar</span>
              </div>
              <Badge className="bg-green-600/10 text-green-700 border-green-200 text-xs">Connected</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span className="text-sm">Gmail</span>
              </div>
              <Badge className="bg-green-600/10 text-green-700 border-green-200 text-xs">Connected</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Management */}
        <Card className="bg-card shadow-sm border border-border/30">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiClock className="w-4 h-4" /> Schedule Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {scheduleLoading && !schedule ? (
              <div className="space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>
            ) : scheduleError ? (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{scheduleError}</div>
            ) : schedule ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Daily Briefing Schedule</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{schedule.cron_expression ? cronToHuman(schedule.cron_expression) : 'No schedule'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={schedule.is_active ? 'bg-green-600/10 text-green-700 border-green-200 text-xs' : 'bg-muted text-muted-foreground text-xs'}>
                      {schedule.is_active ? 'Active' : 'Paused'}
                    </Badge>
                    <Button
                      size="sm"
                      variant={schedule.is_active ? 'outline' : 'default'}
                      onClick={handleToggleSchedule}
                      disabled={toggleLoading}
                      className={!schedule.is_active ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}
                    >
                      {toggleLoading ? 'Updating...' : schedule.is_active ? <><FiPause className="mr-1 w-3 h-3" /> Pause</> : <><FiPlay className="mr-1 w-3 h-3" /> Activate</>}
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Timezone</p>
                    <p>{schedule.timezone ?? 'Asia/Kolkata'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Next Run</p>
                    <p>{schedule.next_run_time ? new Date(schedule.next_run_time).toLocaleString() : 'Not scheduled'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Run</p>
                    <p>{schedule.last_run_at ? new Date(schedule.last_run_at).toLocaleString() : 'Never'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Status</p>
                    <p>{schedule.last_run_success === null ? 'N/A' : schedule.last_run_success ? 'Success' : 'Failed'}</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No schedule found.</p>
            )}

            {/* Run History */}
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Run History</h4>
              {logsLoading ? (
                <div className="space-y-1"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-3/4" /></div>
              ) : logs.length === 0 ? (
                <p className="text-xs text-muted-foreground">No runs recorded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {logs.map((log, i) => (
                    <div key={i} className="flex items-center justify-between bg-secondary/50 rounded-md px-3 py-1.5 text-xs">
                      <span>{log?.executed_at ? new Date(log.executed_at).toLocaleString() : ''}</span>
                      <Badge className={`text-[10px] ${log?.success ? 'bg-green-600/10 text-green-700' : 'bg-destructive/10 text-destructive'}`}>
                        {log?.success ? 'Success' : 'Failed'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Knowledge Base */}
        <Card className="bg-card shadow-sm border border-border/30">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2"><FiDatabase className="w-4 h-4" /> Knowledge Base</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span className="text-sm">Knowledge Base Connected</span>
              <Badge variant="outline" className="text-xs ml-auto">ID: {RAG_ID.slice(0, 8)}...</Badge>
            </div>
            <KnowledgeBaseUpload ragId={RAG_ID} />
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  )
}
