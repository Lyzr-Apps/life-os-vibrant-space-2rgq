'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiBookOpen, FiStar, FiList, FiExternalLink, FiFileText, FiPlus, FiFile } from 'react-icons/fi'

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
  doc_link?: string
  distribution?: { day: string; task: string; duration: string }[]
}

interface TrackersSectionProps {
  items: TrackerItem[]
  useSampleData: boolean
  onCreateDoc: (title: string, content: string, category: string) => void
  onCreateDocForItem: (itemTitle: string) => void
  docCreating: boolean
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
  { type: 'idea', title: 'Habit Tracking Mobile App', category: 'idea', description: 'Build a minimalist habit tracker with streaks and social accountability', date_logged: '2026-02-28', doc_link: 'https://docs.google.com/document/d/example1' },
  { type: 'idea', title: 'AI-Powered Study Planner', category: 'idea', description: 'ML model that optimizes study schedule based on performance data', date_logged: '2026-02-25' },
  { type: 'idea', title: 'Campus Meal Delivery Service', category: 'idea', description: 'Peer-to-peer meal sharing platform for college students', date_logged: '2026-02-20' },
  { type: 'idea', title: 'Spaced Repetition Insights', category: 'learning', description: 'Research on how spaced repetition can improve long-term retention for STEM subjects', date_logged: '2026-02-27', doc_link: 'https://docs.google.com/document/d/example2' },
  { type: 'idea', title: 'Active Recall vs Re-reading', category: 'learning', description: 'Notes on the effectiveness of active recall strategies from cognitive science papers', date_logged: '2026-02-22' },
  { type: 'idea', title: 'Transformer Architecture Deep Dive', category: 'research', description: 'Detailed analysis of attention mechanisms and their applications beyond NLP', date_logged: '2026-02-26', doc_link: 'https://docs.google.com/document/d/example3' },
  { type: 'idea', title: 'Quantum Computing Basics', category: 'research', description: 'Overview of qubits, superposition, and potential applications in optimization', date_logged: '2026-02-18' },
]

const SAMPLE_INTERNSHIPS: TrackerItem[] = [
  { type: 'internship', title: 'Software Engineering Intern', subject: 'TechCorp', status: 'Applied', deadline: '2026-03-15', description: 'Full-stack development role, React + Python' },
  { type: 'internship', title: 'Data Science Intern', subject: 'DataLab Inc', status: 'Interview Scheduled', deadline: '2026-03-10', description: 'ML research team, NLP focus' },
]

export default function TrackersSection(props: TrackersSectionProps) {
  const { items, useSampleData, onCreateDoc, onCreateDocForItem, docCreating } = props
  const [showNewDocForm, setShowNewDocForm] = useState(false)
  const [newDocTitle, setNewDocTitle] = useState('')
  const [newDocContent, setNewDocContent] = useState('')
  const [newDocCategory, setNewDocCategory] = useState<'idea' | 'learning' | 'research'>('idea')

  const assignments = useSampleData
    ? SAMPLE_ASSIGNMENTS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'assignment')

  const allVaultItems = useSampleData
    ? SAMPLE_IDEAS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'idea')

  const internships = useSampleData
    ? SAMPLE_INTERNSHIPS
    : items.filter(i => (i?.type ?? '').toLowerCase() === 'internship')

  const learnings = allVaultItems.filter(i => (i?.category ?? '').toLowerCase() === 'learning')
  const research = allVaultItems.filter(i => (i?.category ?? '').toLowerCase() === 'research')
  const ideas = allVaultItems.filter(i => {
    const cat = (i?.category ?? '').toLowerCase()
    return cat !== 'learning' && cat !== 'research'
  })

  // All items with doc links across all types
  const allDocItems = (useSampleData ? [...SAMPLE_IDEAS, ...SAMPLE_ASSIGNMENTS, ...SAMPLE_INTERNSHIPS] : items).filter(i => i?.doc_link)

  const handleNewDoc = () => {
    if (!newDocTitle.trim() || docCreating) return
    onCreateDoc(newDocTitle.trim(), newDocContent.trim() || newDocTitle.trim(), newDocCategory)
    setNewDocTitle('')
    setNewDocContent('')
    setShowNewDocForm(false)
  }

  function renderVaultItem(item: TrackerItem, idx: number) {
    return (
      <Card key={idx} className="bg-secondary/30 border border-border/20">
        <CardContent className="p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-sm">{item?.title ?? ''}</h4>
            {item?.category && <Badge variant="outline" className="text-xs">{item.category}</Badge>}
          </div>
          {item?.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
          <div className="flex items-center gap-2 mt-1.5">
            {item?.doc_link ? (
              <a href={item.doc_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline bg-accent/10 px-2.5 py-1 rounded transition-colors hover:bg-accent/20">
                <FiFileText className="w-3 h-3" /> Open in Google Docs
              </a>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onCreateDocForItem(item?.title ?? '')}
                disabled={docCreating || !item?.title}
                className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-accent"
              >
                <FiPlus className="w-3 h-3" />
                <FiFileText className="w-3 h-3" />
                {docCreating ? 'Creating...' : 'Create Doc'}
              </Button>
            )}
          </div>
          {item?.date_logged && <p className="text-[10px] text-muted-foreground">Logged: {item.date_logged}</p>}
        </CardContent>
      </Card>
    )
  }

  function renderVaultSection(title: string, sectionItems: TrackerItem[]) {
    if (sectionItems.length === 0) return null
    return (
      <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-2">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sectionItems.map((item, i) => renderVaultItem(item, i))}
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[calc(100vh-64px)]">
      <div className="p-6">
        <Tabs defaultValue="assignments">
          <TabsList className="mb-4">
            <TabsTrigger value="assignments" className="gap-1.5"><FiBookOpen className="w-3.5 h-3.5" /> Assignments</TabsTrigger>
            <TabsTrigger value="internships" className="gap-1.5"><FiStar className="w-3.5 h-3.5" /> Internships</TabsTrigger>
            <TabsTrigger value="vault" className="gap-1.5"><FiList className="w-3.5 h-3.5" /> Vault</TabsTrigger>
            <TabsTrigger value="docs" className="gap-1.5"><FiFileText className="w-3.5 h-3.5" /> Google Docs</TabsTrigger>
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

          {/* Vault Tab */}
          <TabsContent value="vault">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em]">Vault</CardTitle>
              </CardHeader>
              <CardContent>
                {allVaultItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiList className="mx-auto mb-2 w-6 h-6 opacity-40" />
                    <p>No items saved yet -- log one via Command Center.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {renderVaultSection('Learnings', learnings)}
                    {renderVaultSection('Research', research)}
                    {renderVaultSection('Ideas', ideas)}
                    {learnings.length === 0 && research.length === 0 && ideas.length === 0 && (
                      <div className="text-center py-4 text-muted-foreground text-sm">
                        <p>Items exist but have no recognized category. Categorize them as &quot;learning&quot;, &quot;research&quot;, or &quot;idea&quot;.</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Google Docs Tab */}
          <TabsContent value="docs">
            <Card className="bg-card shadow-sm border border-border/30">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="font-serif text-lg font-semibold tracking-[0.01em] flex items-center gap-2">
                  <FiFileText className="w-4 h-4" /> Google Docs
                </CardTitle>
                <Button
                  variant={showNewDocForm ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setShowNewDocForm(!showNewDocForm)}
                  disabled={docCreating}
                  className="gap-1.5 text-xs"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                  New Document
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* New Document Form */}
                {showNewDocForm && (
                  <Card className="bg-secondary/30 border border-accent/20">
                    <CardContent className="p-4 space-y-3">
                      <h4 className="text-sm font-medium">Create New Google Document</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Title</Label>
                          <Input
                            value={newDocTitle}
                            onChange={(e) => setNewDocTitle(e.target.value)}
                            placeholder="Document title..."
                            className="h-9 text-sm mt-1"
                            disabled={docCreating}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Category</Label>
                          <div className="flex gap-2 mt-1.5">
                            {(['idea', 'learning', 'research'] as const).map(cat => (
                              <button
                                key={cat}
                                onClick={() => setNewDocCategory(cat)}
                                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${newDocCategory === cat ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'}`}
                              >
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Content</Label>
                        <Textarea
                          value={newDocContent}
                          onChange={(e) => setNewDocContent(e.target.value)}
                          placeholder="Write your document content here..."
                          className="min-h-[80px] text-sm mt-1 resize-none"
                          rows={4}
                          disabled={docCreating}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setShowNewDocForm(false)} className="text-xs">Cancel</Button>
                        <Button
                          size="sm"
                          onClick={handleNewDoc}
                          disabled={!newDocTitle.trim() || docCreating}
                          className="bg-accent text-accent-foreground hover:bg-accent/90 text-xs gap-1.5"
                        >
                          <FiFileText className="w-3 h-3" />
                          {docCreating ? 'Creating...' : 'Create in Google Docs'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Linked Documents List */}
                {allDocItems.length === 0 && !showNewDocForm ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FiFileText className="mx-auto mb-2 w-8 h-8 opacity-40" />
                    <p className="mb-2">No Google Documents linked yet.</p>
                    <p className="text-xs opacity-70">Create a new document above, or log ideas/learnings/research via the Command Center to automatically create Google Docs.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allDocItems.map((item, i) => (
                      <a
                        key={i}
                        href={item.doc_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-secondary/30 border border-border/20 rounded-lg p-3.5 hover:bg-secondary/50 transition-colors group"
                      >
                        <div className="w-9 h-9 rounded-md bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <FiFile className="w-4 h-4 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item?.title ?? 'Untitled Document'}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {item?.category && <Badge variant="outline" className="text-[10px]">{item.category}</Badge>}
                            {item?.type && <span className="text-[10px] text-muted-foreground">{item.type}</span>}
                            {item?.date_logged && <span className="text-[10px] text-muted-foreground">{item.date_logged}</span>}
                          </div>
                          {item?.description && <p className="text-xs text-muted-foreground mt-1 truncate">{item.description}</p>}
                        </div>
                        <FiExternalLink className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </a>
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
