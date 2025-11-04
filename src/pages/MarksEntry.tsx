import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Save } from 'lucide-react';
import { toast } from 'sonner';
import { type Student } from '@/data/mockData';

interface Exam {
  id?: string;
  name: string;
  date: string; // YYYY-MM-DD
  term?: string;
  clazz: string;
  section?: string;
  maxMarks: number;
  weightage?: number | null;
}

export default function MarksEntry() {
  const { user } = useAuth();
  const email = user?.email || '';
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';

  const examPresets: Array<{ key: string; label: string; name: string; term: string; weightage: number }> = [
    { key: 'CT1', label: 'CT1 (Class Test 1)', name: 'Class Test 1', term: 'Term 1', weightage: 10 },
    { key: 'CT2', label: 'CT2 (Class Test 2)', name: 'Class Test 2', term: 'Term 1', weightage: 10 },
    { key: 'MID', label: 'Mid Term', name: 'Mid Term', term: 'Term 1', weightage: 30 },
    { key: 'FINAL', label: 'Finals', name: 'Finals', term: 'Term 2', weightage: 50 },
  ];

  const [subjects, setSubjects] = useState<string[]>([]);
  const [subject, setSubject] = useState<string>('');
  const [weakSubject, setWeakSubject] = useState<string>('');

  const [exams, setExams] = useState<Exam[]>([]);
  const [examId, setExamId] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);

  const [newExam, setNewExam] = useState<Exam>({ name: '', date: new Date().toISOString().split('T')[0], term: '', clazz: '11', section: 'A', maxMarks: 100, weightage: null });
  const [preset, setPreset] = useState<string>('');

  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<Record<string, string>>({}); // studentId -> marks string

  // Combine fetched exams with presets for current class/section so teachers can select something even if backend is empty
  const presetExams = useMemo<Exam[]>(() => {
    const today = new Date().toISOString().split('T')[0];
    return examPresets.map(p => ({
      id: `preset:${p.key}:${(newExam.clazz || '')}-${(newExam.section || '')}`,
      name: p.name,
      date: today,
      term: p.term,
      clazz: newExam.clazz,
      section: newExam.section,
      maxMarks: newExam.maxMarks ?? 100,
      weightage: p.weightage,
    }));
  }, [newExam.clazz, newExam.section, newExam.maxMarks]);

  const allExams = useMemo<Exam[]>(() => [...exams, ...presetExams], [exams, presetExams]);

  // Load teacher subjects
  useEffect(() => {
    (async () => {
      if (!email) return;
      try {
        const res = await fetch(`${base}/teachers/by-email?email=${encodeURIComponent(email)}`);
        if (res.ok) {
          const t = await res.json();
          const subs: string[] = Array.isArray(t.subjects) ? t.subjects : [];
          setSubjects(subs);
          if (!subject && subs.length > 0) setSubject(subs[0]);
        }
      } catch {}
    })();
  }, [email, base]);

  // Initialize weak subject default when subjects load
  useEffect(() => {
    if (!weakSubject && subjects.length > 0) setWeakSubject(subjects[0]);
  }, [subjects, weakSubject]);

  // Load exams (optionally by class/section from newExam filter)
  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams();
        if (newExam.clazz) params.set('class', newExam.clazz);
        if (newExam.section) params.set('section', newExam.section);
        const res = await fetch(`${base}/marks/exams?${params.toString()}`, { headers: { 'X-Email': email } });
        if (res.ok) {
          const data: Exam[] = await res.json();
          setExams(data);
          if (!examId) {
            if (data.length > 0) setExamId(data[0].id!);
            else if (presetExams.length > 0) setExamId(presetExams[0].id!);
          }
        } else {
          if (!examId && presetExams.length > 0) setExamId(presetExams[0].id!);
        }
      } catch {}
    })();
  }, [base, email, newExam.clazz, newExam.section, examId, presetExams]);

  // Load students for exam class/section
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${base}/students`);
        if (res.ok) {
          const data: Student[] = await res.json();
          const clazz = currentExam?.clazz ?? newExam.clazz;
          const section = currentExam?.section ?? newExam.section;
          const filtered = data.filter(s => (!clazz || s.class === clazz) && (!section || s.section === section));
          setStudents(filtered);
          const init: Record<string, string> = {};
          filtered.forEach(s => { init[s.id] = marks[s.id] ?? ''; });
          setMarks(init);
        }
      } catch {}
    })();
  }, [base, examId, newExam.clazz, newExam.section]);

  const currentExam = useMemo(() => allExams.find(e => e.id === examId), [allExams, examId]);
  const maxMarks = currentExam?.maxMarks ?? newExam.maxMarks ?? 100;

  const ensureRealExamId = async (): Promise<string> => {
    if (examId && !examId.startsWith('preset:')) return examId;
    // Build from the selected preset/currentExam info
    const payload: Exam = {
      name: (currentExam?.name || newExam.name || 'Exam').trim(),
      date: (currentExam?.date || newExam.date || new Date().toISOString().split('T')[0]).slice(0, 10),
      term: (currentExam?.term || newExam.term || 'Term 1').trim(),
      clazz: (currentExam?.clazz || newExam.clazz || '11').toString(),
      section: (currentExam?.section || newExam.section || 'A').toString(),
      maxMarks: currentExam?.maxMarks || newExam.maxMarks || 100,
      weightage: currentExam?.weightage ?? (newExam.weightage ?? null),
    };
    const res = await fetch(`${base}/marks/exams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Email': email },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const msg = await res.text();
      throw new Error(`Create exam failed (${res.status}): ${msg || 'Unknown error'}`);
    }
    const created: Exam = await res.json();
    setExams(prev => [created, ...prev]);
    setExamId(created.id!);
    return created.id!;
  };

  const createExamForPreset = async (presetKey: string): Promise<string> => {
    const p = examPresets.find(x => x.key === presetKey);
    const payload: Exam = {
      name: p?.name || 'Exam',
      date: new Date().toISOString().split('T')[0],
      term: p?.term || 'Term 1',
      clazz: newExam.clazz,
      section: newExam.section,
      maxMarks: newExam.maxMarks || 100,
      weightage: p?.weightage ?? null,
    };
    const res = await fetch(`${base}/marks/exams`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Email': email }, body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(await res.text());
    const created: Exam = await res.json();
    setExams(prev => [created, ...prev]);
    return created.id!;
  };

  const fillRandomForCurrent = () => {
    if (!subject) { toast.error('Select subject'); return; }
    const low = subject === weakSubject ? 35 : 55;
    const high = subject === weakSubject ? 65 : 90;
    const updated: Record<string, string> = {};
    students.forEach(s => {
      const val = Math.min(maxMarks, Math.max(0, Math.round(low + Math.random() * (high - low))));
      updated[s.id] = String(val);
    });
    setMarks(updated);
  };

  const generateRandomForAllPresets = async () => {
    if (subjects.length === 0) { toast.error('No subjects available'); return; }
    try {
      for (const p of examPresets) {
        const exId = await createExamForPreset(p.key);
        for (const sub of subjects) {
          const low = sub === weakSubject ? 35 : 55;
          const high = sub === weakSubject ? 65 : 90;
          const entries = students.map(s => ({
            studentId: s.id,
            marksObtained: Math.min(maxMarks, Math.max(0, Math.round(low + Math.random() * (high - low))))
          }));
          const res = await fetch(`${base}/marks`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Email': email },
            body: JSON.stringify({ examId: exId, subject: sub, entries })
          });
          if (!res.ok) throw new Error(await res.text());
        }
      }
      toast.success('Random marks generated for all presets');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to generate marks');
    }
  };

  const handleCreateExam = async () => {
    if (!newExam.name || !newExam.date || !newExam.clazz) {
      toast.error('Please fill exam name, date and class');
      return;
    }
    try {
      setCreating(true);
      const res = await fetch(`${base}/marks/exams`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Email': email },
        body: JSON.stringify(newExam)
      });
      if (!res.ok) throw new Error(await res.text());
      const created: Exam = await res.json();
      setExams(prev => [created, ...prev]);
      setExamId(created.id!);
      toast.success('Exam saved');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save exam');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveMarks = async () => {
    if (!subject) { toast.error('Select subject'); return; }
    const realExamId = await ensureRealExamId().catch((e) => { toast.error(typeof e === 'string' ? e : 'Failed to prepare exam'); return ''; });
    if (!realExamId) return;
    const entries = Object.entries(marks)
      .filter(([_, v]) => v !== '')
      .map(([studentId, v]) => ({ studentId, marksObtained: Number(v) }));
    try {
      const res = await fetch(`${base}/marks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Email': email },
        body: JSON.stringify({ examId: realExamId, subject, entries })
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success('Marks saved');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save marks');
    }
  };

  const handleExport = () => {
    if (!examId) { toast.error('Select exam'); return; }
    const params = new URLSearchParams({ examId });
    if (subject) params.append('subject', subject);
    const url = `${base}/marks/export.csv?${params.toString()}`;
    fetch(url, { headers: { 'X-Email': email }})
      .then(async (res) => { if (!res.ok) throw new Error(await res.text()); return res.text(); })
      .then((csv) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const href = URL.createObjectURL(blob);
        link.href = href;
        link.download = `marks-${examId}${subject ? '-' + subject : ''}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(href);
        toast.success('Exported');
      })
      .catch((e) => toast.error(typeof e === 'string' ? e : 'Failed to export'));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Enter Marks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Subject</label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(sub => <SelectItem key={sub} value={sub}>{sub}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Weak Subject</label>
              <Select value={weakSubject} onValueChange={setWeakSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select weak subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(sub => <SelectItem key={sub} value={sub}>{sub}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Exam</label>
              <Select value={examId} onValueChange={setExamId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select exam" />
                </SelectTrigger>
                <SelectContent>
                  {allExams.map(e => (
                    <SelectItem key={e.id} value={e.id!}>
                      {e.name} • {e.id?.startsWith('preset:') ? 'Preset' : e.date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 flex items-end gap-2">
              <Button onClick={() => setCreating(v => !v)} variant={creating ? 'default' : 'outline'}>
                {creating ? 'Creating New Exam' : 'Create New Exam'}
              </Button>
              <Button onClick={handleExport} variant="outline">
                <Download className="w-4 h-4 mr-2" /> Export CSV
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
            <div className="md:col-span-3 flex items-end gap-2">
              <Button variant="outline" onClick={fillRandomForCurrent}>Fill Random (Current Subject)</Button>
              <Button className="gradient-primary" onClick={generateRandomForAllPresets}>Generate Random for All Presets</Button>
            </div>
          </div>
          {creating && (
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mt-4">
              <Select
                value={preset}
                onValueChange={(v) => {
                  setPreset(v);
                  const p = examPresets.find(x => x.key === v);
                  if (p) {
                    setNewExam(ne => ({
                      ...ne,
                      name: p.name,
                      term: p.term,
                      weightage: p.weightage,
                    }));
                  }
                }}
              >
                <SelectTrigger><SelectValue placeholder="Preset" /></SelectTrigger>
                <SelectContent>
                  {examPresets.map(p => (
                    <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="Name" value={newExam.name} onChange={e => setNewExam({ ...newExam, name: e.target.value })} />
              <Input type="date" value={newExam.date} onChange={e => setNewExam({ ...newExam, date: e.target.value })} />
              <Input placeholder="Term" value={newExam.term || ''} onChange={e => setNewExam({ ...newExam, term: e.target.value })} />
              <Select value={newExam.clazz} onValueChange={(v) => setNewExam({ ...newExam, clazz: v })}>
                <SelectTrigger><SelectValue placeholder="Class" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="11">Class 11</SelectItem>
                  <SelectItem value="12">Class 12</SelectItem>
                </SelectContent>
              </Select>
              <Select value={newExam.section || ''} onValueChange={(v) => setNewExam({ ...newExam, section: v })}>
                <SelectTrigger><SelectValue placeholder="Section" /></SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map(sec => (
                    <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input type="number" placeholder="Max Marks" value={newExam.maxMarks} onChange={e => setNewExam({ ...newExam, maxMarks: Number(e.target.value || 0) })} />
              <div className="md:col-span-6">
                <Button onClick={handleCreateExam}>Save Exam</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Marks Entry {currentExam ? `• ${currentExam.name}` : ''} {subject ? `• ${subject}` : ''} (Max {maxMarks})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Roll No</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Marks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.rollNumber}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      max={maxMarks}
                      value={marks[s.id] ?? ''}
                      onChange={(e) => setMarks(prev => ({ ...prev, [s.id]: e.target.value }))}
                      className="w-32"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4">
            <Button onClick={handleSaveMarks} className="gradient-primary">
              <Save className="w-4 h-4 mr-2" /> Save Marks
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
