import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  GraduationCap,
  LogOut,
  BookOpen,
  TrendingUp,
  Award,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Droplet,
  User,
  Trophy,
  Medal,
  Star
} from 'lucide-react';
import { toast } from 'sonner';
import { mockSubjects, mockActivities, mockAchievements } from '@/data/mockData';

export default function StudentDashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;
  const [activeTab, setActiveTab] = useState('academics');
  const [pwOpen, setPwOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';
  const [student, setStudent] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [attModalOpen, setAttModalOpen] = useState(false);
  const [subjectSummary, setSubjectSummary] = useState<Array<{ subject: string; present: number; total: number }>>([]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const getIconComponent = (iconName: string) => {
    const icons: { [key: string]: any } = {
      Trophy,
      Award,
      Medal
    };
    return icons[iconName] || Award;
  };

  // Load student profile from backend so UI reflects DB changes
  useEffect(() => {
    // Instant UI update if we navigated here with freshly created/updated student
    if (location?.state?.student) {
      setStudent(location.state.student);
    }
    if (!user?.email) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${base}/students/by-email?email=${encodeURIComponent(user.email)}`);
        if (res.status === 404) {
          navigate('/student/complete-profile', { replace: true });
          return;
        }
        if (!res.ok) throw new Error('Failed to load student');
        const data = await res.json();
        if (!cancelled) setStudent(data);
      } catch {
        // leave mock fallback if fetch fails
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.email, base, navigate]);

  useEffect(() => {
    if (!attModalOpen || !student?.id) return;
    (async () => {
      try {
        const res = await fetch(`${base}/attendance/summary/student/${encodeURIComponent(student.id)}`, {
          headers: { 'X-Email': user?.email || '' }
        });
        if (res.ok) {
          const rows: Array<{ subject: string; present: number; total: number }> = await res.json();
          setSubjectSummary(rows);
        }
      } catch {}
    })();
  }, [attModalOpen, student?.id, base, user?.email]);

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
              <h1 className="text-xl font-bold">Student Portal</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {student?.name || user?.name}!</p>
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
                    <Label htmlFor="new-pass">New Password</Label>
                    <Input id="new-pass" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-pass">Confirm Password</Label>
                    <Input id="confirm-pass" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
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
        {/* Loading / Missing Profile Handling */}
        {loading && (
          <div className="py-16 text-center text-muted-foreground">Loading your profile...</div>
        )}
        {!loading && !student && (
          <div className="py-16 text-center text-muted-foreground">
            Profile not found. Please complete your profile.
            <div className="mt-4">
              <Button className="gradient-primary" onClick={() => navigate('/student/complete-profile')}>Complete Profile</Button>
            </div>
          </div>
        )}

        {/* Profile Section */}
        {!loading && student && (
        <Card className="mb-8 overflow-hidden hover-lift">
          <div className="h-32 gradient-primary" />
          <CardContent className="relative pt-16 pb-6">
            <Avatar className="absolute -top-16 left-6 w-32 h-32 border-4 border-card shadow-xl">
              <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                {getInitials(student.name)}
              </AvatarFallback>
            </Avatar>
            <div className="ml-40">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold">{student.name}</h2>
                <Badge className="bg-success text-success-foreground">
                  {student.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <p className="text-sm text-muted-foreground">Student ID</p>
                  <p className="font-semibold">{student.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Batch - Section</p>
                  <p className="font-semibold">
                    {student.class} - {student.section}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Roll Number</p>
                  <p className="font-semibold">{student.rollNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Blood Group</p>
                  <p className="font-semibold">{student.bloodGroup}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {!loading && student && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift cursor-pointer" onClick={() => setAttModalOpen(true)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Attendance
              </CardTitle>
              <Calendar className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{student.attendance}%</div>
              <Progress value={student.attendance} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="hover-lift cursor-pointer" onClick={() => navigate('/student/marks')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Marks
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">View</div>
              <p className="text-sm text-muted-foreground mt-2">See your scores</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="academics">Academics</TabsTrigger>
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>
        <TabsContent value="academics">
          <Card>
            <CardHeader>
              <CardTitle>Academic Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockSubjects.map((subject, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{subject.name}</span>
                        <div className="flex items-center gap-4">
                          <Badge variant="outline">{subject.grade}</Badge>
                          <span className="text-sm font-semibold">{subject.marks}%</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {subject.teacher} • {subject.credits} Credits
                      </p>
                    </div>
                  </div>
                  <Progress value={subject.marks} className="h-2" />
                  {subject.units && subject.units.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                      {subject.units.map((u, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{u.name}</span>
                            <span className="font-medium">{u.marks}%</span>
                          </div>
                          <Progress value={u.marks} className="h-1.5" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {!loading && student && (
          <TabsContent value="personal" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Personal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{student.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{student.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Date of Birth</p>
                      <p className="font-medium">{student.dob}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Droplet className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Blood Group</p>
                      <p className="font-medium">{student.bloodGroup}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-medium">{student.address}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Parent/Guardian Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium text-lg">{student.parentName}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Contact</p>
                      <p className="font-medium">{student.parentContact}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          )}

          <TabsContent value="activities">
            <Card>
              <CardHeader>
                <CardTitle>Extra-Curricular Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockActivities.map((activity, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                      <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{activity.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {activity.role} • {activity.year}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle>Achievements & Awards</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAchievements.map((achievement, index) => {
                    const IconComponent = getIconComponent(achievement.icon);
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20"
                      >
                        <div className="w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-6 h-6 text-yellow-900" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{achievement.title}</h4>
                          <p className="text-sm text-muted-foreground">{achievement.date}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Subject-wise Attendance Modal */}
        <Dialog open={attModalOpen} onOpenChange={setAttModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Subject-wise Attendance</DialogTitle>
              <DialogDescription>Breakdown of your attendance by subject.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {subjectSummary.map((s, i) => {
                const pct = s.total ? Math.round((Number(s.present) * 100) / Number(s.total)) : 0;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <span className="font-medium">{s.subject}</span>
                      <span className="text-muted-foreground">{s.present}/{s.total} • {pct}%</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
              {subjectSummary.length === 0 && (
                <div className="text-sm text-muted-foreground">No attendance records yet.</div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <Button
            onClick={() => navigate('/student/study-materials')}
            className="gradient-primary"
            size="lg"
          >
            <BookOpen className="w-5 h-5 mr-2" />
            View Study Materials
          </Button>
        </div>
      </div>
    </div>
  );
}
