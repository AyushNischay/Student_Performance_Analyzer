import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { GraduationCap, LogOut, Search, Save, Download } from 'lucide-react';
import { type Student } from '@/data/mockData';
import { toast } from 'sonner';

type AttendanceStatus = 'present' | 'absent' | 'late';

interface AttendanceRecord {
  studentId: string;
  subject?: string;
  status: AttendanceStatus;
}

export default function AttendanceManagement() {
  const { logout, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [subject, setSubject] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';
  const email = user?.email || '';
  const [subjects, setSubjects] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${base}/students`);
        if (res.ok) {
          const data: Student[] = await res.json();
          setStudents(data);
          setAttendance(data.map((s) => ({ studentId: s.id, subject, status: 'present' as AttendanceStatus })));
        }
      } catch {}
    };
    load();
  }, [base]);

  // Load teacher subjects for subject-wise attendance options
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

  // Prefill attendance from server when date/class/section changes
  useEffect(() => {
    if (!selectedDate) return;
    const params = new URLSearchParams({ date: selectedDate });
    if (subject) params.append('subject', subject);
    if (classFilter !== 'all') params.append('class', classFilter);
    if (sectionFilter !== 'all') params.append('section', sectionFilter);
    (async () => {
      try {
        const res = await fetch(`${base}/attendance?${params.toString()}`, {
          headers: { 'X-Email': email }
        });
        if (res.ok) {
          const records: AttendanceRecord[] = await res.json();
          const byId = new Map(records.map(r => [r.studentId, r.status] as const));
          setAttendance(prev => {
            const baseList = students.length > 0 ? students : [];
            return baseList.map(s => ({
              studentId: s.id,
              subject,
              status: (byId.get(s.id) as AttendanceStatus) || 'present'
            }));
          });
        }
      } catch {}
    })();
  }, [selectedDate, subject, classFilter, sectionFilter, students, base, email]);

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = classFilter === 'all' || student.class === classFilter;
    return matchesSearch && matchesClass;
  });

  const updateAttendance = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => {
      const idx = prev.findIndex((r) => r.studentId === studentId);
      if (idx === -1) {
        return [...prev, { studentId, subject, status }];
      }
      const next = [...prev];
      next[idx] = { ...next[idx], subject, status };
      return next;
    });
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    const variants = {
      present: 'bg-success text-success-foreground',
      absent: 'bg-destructive text-destructive-foreground',
      late: 'bg-warning text-warning-foreground'
    };
    return variants[status];
  };

  const handleSave = async () => {
    try {
      const payload = {
        date: selectedDate,
        records: attendance.map(r => ({ ...r, subject }))
      };
      const res = await fetch(`${base}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Email': email },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        toast.success('Attendance saved successfully!');
      } else {
        const msg = await res.text();
        toast.error(msg || 'Failed to save attendance');
      }
    } catch {
      toast.error('Failed to save attendance');
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams({ date: selectedDate });
    if (subject) params.append('subject', subject);
    if (classFilter !== 'all') params.append('class', classFilter);
    if (sectionFilter !== 'all') params.append('section', sectionFilter);
    const url = `${base}/attendance/export.csv?${params.toString()}`;
    fetch(url, { headers: { 'X-Email': email }})
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.text();
      })
      .then((csv) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const href = URL.createObjectURL(blob);
        link.href = href;
        link.download = `attendance-${selectedDate}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(href);
        toast.success('Attendance exported successfully!');
      })
      .catch((e) => {
        toast.error(typeof e === 'string' ? e : 'Failed to export');
      });
  };

  const presentCount = attendance.filter((r) => r.status === 'present').length;
  const absentCount = attendance.filter((r) => r.status === 'absent').length;
  const lateCount = attendance.filter((r) => r.status === 'late').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Attendance Management</h1>
              <p className="text-sm text-muted-foreground">Track student attendance</p>
            </div>
          </div>
          <Button onClick={logout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((sub) => (
                    <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  <SelectItem value="11">Class 11</SelectItem>
                  <SelectItem value="12">Class 12</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sectionFilter} onValueChange={setSectionFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map((sec) => (
                    <SelectItem key={sec} value={sec}>Section {sec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full md:w-48"
              />
            </div>
          </CardContent>
        </Card>

        {/* Attendance Table */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Mark Attendance - {selectedDate}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => {
                  const record = attendance.find((r) => r.studentId === student.id);
                  const status: AttendanceStatus = (record?.status as AttendanceStatus) ?? 'present';
                  return (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.rollNumber}</TableCell>
                      <TableCell>{student.name}</TableCell>
                      <TableCell>
                        {student.class} - {student.section}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(status)}>
                          {status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={status === 'present' ? 'default' : 'outline'}
                            onClick={() => updateAttendance(student.id, 'present')}
                          >
                            Present
                          </Button>
                          <Button
                            size="sm"
                            variant={status === 'absent' ? 'default' : 'outline'}
                            onClick={() => updateAttendance(student.id, 'absent')}
                          >
                            Absent
                          </Button>
                          <Button
                            size="sm"
                            variant={status === 'late' ? 'default' : 'outline'}
                            onClick={() => updateAttendance(student.id, 'late')}
                          >
                            Late
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-success mb-2">{presentCount}</div>
                <p className="text-muted-foreground">Present</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-destructive mb-2">{absentCount}</div>
                <p className="text-muted-foreground">Absent</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-warning mb-2">{lateCount}</div>
                <p className="text-muted-foreground">Late</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={handleSave} className="gradient-primary" size="lg">
            <Save className="w-5 h-5 mr-2" />
            Save Attendance
          </Button>
          <Button onClick={handleExport} variant="outline" size="lg">
            <Download className="w-5 h-5 mr-2" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}
