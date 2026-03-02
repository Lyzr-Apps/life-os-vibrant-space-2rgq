'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiBookOpen, FiStar, FiList } from 'react-icons/fi'

interface TrackerItem {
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
  distribution?: { day: string; task: string; duration: string }[]
}

interface TrackersSectionProps {
  items: TrackerItem[]
  useSampleData: boolean
}

function priorityBadge(priority?: string) {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high' || p === 'urgent') return <Badge className="bg-destructive text-destructive-foreground text-xs">{priority}</Badge>
  if (p === 'medium') return <Badge className="bg-accent text-accent-foreground text-xs">{priority}</Badge>
  return <Badge className="bg-secondary text-secondary-foreground text-xs">{priority ?? 'Low'}</Badge>
}

function statusBadge(status?: string) {
  const s = (status ?? '').toLowerCase()
  if (s === 'completed' || s === 'done') return <Badge className="bg-green-600 text-white text-xs">{status}</Badge>
  if (s === 'in-progress' || s === 'in progress') return <Badge className="bg-amber-500 text-white text-xs">{status}</Badge>
  return <Badge className="bg-muted text-muted-foreground text-xs">{status ?? 'Pending'}</Badge>
}

const SAMPLE_ASSIGNMENTS: TrackerItem[] = [
  { type: 'assignment', title: 'Linear Algebra Problem Set 4', subject: 'Mathematics', deadline: '2026-03-05', estimated_time: '3 hours', priority: 'High', status: 'In Progress', description: 'Complete problems 1-20 from Chapter 4' },
  { type: 'assignment', title: 'Physics Lab Report', subject: 'Physics', deadline: '2026-03-07', estimated_time: '2 hours', priority: 'Medium', status: 'Pending', description: 'Write up results from pendulum experiment' },
  { type: 'assignment', title: 'English Essay Draft', subject: 'English', deadline: '2026-03-04', estimated_time: '4 hours', priority: 'High', status: 'Completed', description: 'Argumentative essay on climate policy' },
]

const SAMPLE_IDEAS: TrackerItem[] = [
  { type: 'idea', title: 'Habit Tracking Mobile App', category: 'Project', description: 'Build a minimalist habit tracker with streaks and social accountability', date_logged: '2026-02-28' },
  { type: 'idea', title: 'AI-Powered Study Planner', category: 'Project', description: 'ML model that optimizes study schedule based on performance data', date_logged: '2026-02-25' },
  { type: 'idea', title: 'Campus Meal Delivery Service', category: 'Business', description: 'Peer-to-peer meal sharing platform for college students', date_logged: '2026-02-20' },
]

const SAMPLE_INTERNSHIPS: TrackerItem[] = [
  { type: 'internship', title: 'Software Engineering Intern', subject: 'TechCorp', status: 'Applied', deadline: '2026-03-15', description: 'Full-stack development role, React + Python' },
  { type: 'internship', title: 'Data Science Intern', subject: 'DataLab Inc', status: 'Interview Scheduled', deadline: '2026-03-10', description: 'ML research team, NLP focus' },
]

export default function TrackersSection(props: TrackersSectionProps) {
  const { items, useSampleData } = props

  const assignments = useSampleData
    ? SAMPLE_ASSIGNMENTS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'assignment')

  const ideas = useSampleData
    ? SAMPLE_IDEAS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'idea')

  const internships = useSampleData
    ? SAMPLE_INTERNSHIPS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'internship')

  const ideaGroups: Record<string, TrackerItem[]> = {}
  ideas.forEach(idea => {
    const cat = idea?.category ?? 'Uncategorized'
    if (!ideaGroups[cat]) ideaGroups[cat] = []
    ideaGroups[cat].push(idea)
  })

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      <div className="p-6">
        <Tabs defaultValue="assignments">
          <TabsList className="mb-4">
            <TabsTrigger value="assignments" className="gap-1.5"><FiBookOpen className="w-3.5 h-3.5" /> Assignments</TabsTrigger>
            <TabsTrigger value="internships" className="gap-1.5"><FiStar className="w-3.5 h-3.5" /> Internships</TabsTrigger>
            <TabsTrigger value="ideas" className="gap-1.5"><FiList className="w-3.5 h-3.5" /> Idea Vault</TabsTrigger>
          </TabsList>

          {/* Assignments Tab */}
          <TabsContent value="assignments">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em]">Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                {assignments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiBookOpen className="mx-auto mb-2 w-6 h-6 opacity-40" />
                    <p>No assignments tracked yet -- log one via Command Center.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="text-left py-2 pr-3 font-medium">Subject</th>
                          <th className="text-left py-2 pr-3 font-medium">Task</th>
                          <th className="text-left py-2 pr-3 font-medium">Deadline</th>
                          <th className="text-left py-2 pr-3 font-medium">Est. Time</th>
                          <th className="text-left py-2 pr-3 font-medium">Priority</th>
                          <th className="text-left py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assignments.map((a, i) => (
                          <tr key={i} className="border-b border-border/20 hover:bg-secondary/30 transition-colors">
                            <td className="py-2 pr-3">{a?.subject ?? '--'}</td>
                            <td className="py-2 pr-3 font-medium">{a?.title ?? ''}</td>
                            <td className="py-2 pr-3 text-muted-foreground">{a?.deadline ?? '--'}</td>
                            <td className="py-2 pr-3 text-muted-foreground">{a?.estimated_time ?? '--'}</td>
                            <td className="py-2 pr-3">{priorityBadge(a?.priority)}</td>
                            <td className="py-2">{statusBadge(a?.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Internships Tab */}
          <TabsContent value="internships">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em]">Internship Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                {internships.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiStar className="mx-auto mb-2 w-6 h-6 opacity-40" />
                    <p>No internships tracked yet -- log one via Command Center.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {internships.map((intern, i) => (
                      <Card key={i} className="bg-secondary/30 border border-border/20">
                        <CardContent className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">{intern?.title ?? ''}</h4>
                            {statusBadge(intern?.status)}
                          </div>
                          {intern?.subject && <p className="text-xs text-muted-foreground">Company: {intern.subject}</p>}
                          {intern?.description && <p className="text-sm">{intern.description}</p>}
                          {intern?.deadline && <p className="text-xs text-muted-foreground">Follow-up: {intern.deadline}</p>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Ideas Tab */}
          <TabsContent value="ideas">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em]">Idea Vault</CardTitle>
              </CardHeader>
              <CardContent>
                {ideas.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiList className="mx-auto mb-2 w-6 h-6 opacity-40" />
                    <p>No ideas saved yet -- log one via Command Center.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(ideaGroups).map(([category, groupIdeas]) => (
                      <div key={category}>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">{category}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {groupIdeas.map((idea, i) => (
                            <Card key={i} className="bg-secondary/30 border border-border/20">
                              <CardContent className="p-4 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">{idea?.title ?? ''}</h4>
                                  <Badge variant="outline" className="text-xs">{idea?.category ?? ''}</Badge>
                                </div>
                                {idea?.description && <p className="text-sm text-muted-foreground">{idea.description}</p>}
                                {idea?.date_logged && <p className="text-[10px] text-muted-foreground">Logged: {idea.date_logged}</p>}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  )
}
