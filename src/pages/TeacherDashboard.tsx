import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GraduationCap, LogOut, Search, Users, TrendingUp, Award, Calendar } from 'lucide-react';
import { mockSubjects, type Student } from '@/data/mockData';
import { toast } from 'sonner';

export default function TeacherDashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [pwOpen, setPwOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';
  const email = user?.email || '';
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subject, setSubject] = useState<string>('');
  const [summary, setSummary] = useState<Record<string, { present: number; total: number }>>({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${base}/students`);
        if (res.ok) {
          const data: Student[] = await res.json();
          setStudents(data);
          // Initialize selected student if not set
          if (!selectedStudent && data.length > 0) {
            setSelectedStudent(data[0].id);
          }
        }
      } catch {}
    };
    load();
  }, [base]);

  // Load teacher subjects for subject-wise attendance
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

  // Load per-student subject summary when selection changes
  useEffect(() => {
    (async () => {
      if (!selectedStudent) return;
      try {
        const res = await fetch(`${base}/attendance/summary/student/${encodeURIComponent(selectedStudent)}`, {
          headers: { 'X-Email': email }
        });
        if (res.ok) {
          const rows: Array<{ subject: string; present: number; total: number }> = await res.json();
          const map: Record<string, { present: number; total: number }> = {};
          rows.forEach(r => { map[r.subject] = { present: Number(r.present), total: Number(r.total) }; });
          setSummary(map);
          if (!subject && subjects.length > 0) setSubject(subjects[0]);
        }
      } catch {}
    })();
  }, [selectedStudent, base, email, subjects.length]);

  const filtered = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.rollNumber.toLowerCase().includes(q)
    );
  });

  const student = students.find((s) => s.id === selectedStudent);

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
              <h1 className="text-xl font-bold">Teacher Portal</h1>
              <p className="text-sm text-muted-foreground">Welcome, {user?.name}!</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={pwOpen} onOpenChange={setPwOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">Change Password</Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Change Password</DialogTitle>
                  <DialogDescription>Set a new password for your account.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="t-new-pass">New Password</Label>
                    <Input id="t-new-pass" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="t-confirm-pass">Confirm Password</Label>
                    <Input id="t-confirm-pass" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  </div>
                  <Button
                    className="w-full gradient-primary"
                    disabled={submitting}
                    onClick={async () => {
                      if (!newPassword || newPassword !== confirmPassword) {
                        toast.error('Passwords do not match');
                        return;
                      }
                      try {
                        setSubmitting(true);
                        const res = await fetch(`${base}/auth/set-password`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: user?.email, password: newPassword })
                        });
                        if (res.ok) {
                          toast.success('Password updated successfully');
                          setPwOpen(false);
                          setNewPassword('');
                          setConfirmPassword('');
                        } else {
                          const msg = await res.text();
                          toast.error(msg || 'Failed to update password');
                        }
                      } catch {
                        toast.error('Failed to update password');
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                  >
                    Save Password
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button onClick={logout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Select */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Find Student</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger>
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {filtered.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} - {s.rollNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {student && (
          <>
            {/* Student Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Attendance {subject ? `• ${subject}` : ''}
                  </CardTitle>
                  <Users className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  {(() => {
                    const s = subject && summary[subject];
                    const percent = s && s.total > 0 ? Math.round((s.present * 100) / s.total) : student.attendance;
                    return (
                      <>
                        <div className="text-3xl font-bold">{percent}%</div>
                        <Progress value={percent} className="mt-2" />
                      </>
                    );
                  })()}
                  {subjects.length > 0 && (
                    <div className="mt-3">
                      <Select value={subject} onValueChange={setSubject}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map((sub) => (
                            <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Average Marks
                  </CardTitle>
                  <TrendingUp className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{student.averageMarks}%</div>
                  <Progress value={student.averageMarks} className="mt-2" />
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Class Rank
                  </CardTitle>
                  <Award className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">#{student.rank}</div>
                  <p className="text-sm text-muted-foreground mt-2">Out of 120 students</p>
                </CardContent>
              </Card>
            </div>

            {/* Subject Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Subject-wise Performance - {student.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockSubjects.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{subject.name}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                              Class Avg: {subject.average}%
                            </span>
                            <span className="text-sm font-semibold">{subject.marks}%</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Teacher: {subject.teacher}
                        </p>
                      </div>
                    </div>
                    <Progress value={subject.marks} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-4 mt-8">
              {user?.role === 'admin' ? (
                <>
                  <Button
                    onClick={() => navigate('/admin/students')}
                    className="gradient-primary"
                    size="lg"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Admin: Manage Students
                  </Button>
                  <Button
                    onClick={() => navigate('/teacher/attendance')}
                    variant="outline"
                    size="lg"
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button
                    onClick={() => navigate('/teacher/marks')}
                    variant="outline"
                    size="lg"
                  >
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Enter Marks
                  </Button>
                  <Button
                    onClick={() => navigate('/admin/teachers')}
                    variant="outline"
                    size="lg"
                  >
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Admin: Manage Teachers
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => navigate('/teacher/attendance')}
                    className="gradient-primary"
                    size="lg"
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button
                    onClick={() => navigate('/teacher/marks')}
                    variant="outline"
                    size="lg"
                  >
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Enter Marks
                  </Button>
                  <Button
                    onClick={() => navigate('/teacher/students')}
                    variant="outline"
                    size="lg"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Manage Students
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
