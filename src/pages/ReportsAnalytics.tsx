import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GraduationCap, LogOut, Calendar, Users, TrendingUp, BookOpen } from 'lucide-react';

export default function ReportsAnalytics() {
  const { logout, user } = useAuth();
  const email = user?.email || '';
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';
  const [dateRange, setDateRange] = useState('month');
  const [attSummary, setAttSummary] = useState<Array<{ class: string; section: string; present: number; total: number }>>([]);
  const [marksSummary, setMarksSummary] = useState<Array<{ subject: string; avg_marks: number; count: number; max_marks: number }>>([]);
  const [atRiskAttendance, setAtRiskAttendance] = useState<Array<{ student_id: string; name: string; class: string; section: string; present: number; total: number }>>([]);
  const [atRiskMarks, setAtRiskMarks] = useState<Array<{ student_id: string; name: string; class: string; section: string; subject: string; marks_obtained: number; max_marks: number; percent: number }>>([]);
  const [distribution, setDistribution] = useState<Array<{ bucket: string; count: number }>>([]);
  const [riskThresholdAtt, setRiskThresholdAtt] = useState<number>(75);
  const [riskThresholdMarks, setRiskThresholdMarks] = useState<number>(40);
  const [distSubject, setDistSubject] = useState<string>('');

  const { from, to } = useMemo(() => {
    const today = new Date();
    const to = today.toISOString().split('T')[0];
    const d = new Date(today);
    if (dateRange === 'week') d.setDate(d.getDate() - 7);
    else if (dateRange === 'month') d.setMonth(d.getMonth() - 1);
    else d.setFullYear(d.getFullYear() - 1);
    const from = d.toISOString().split('T')[0];
    return { from, to };
  }, [dateRange]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${base}/analytics/attendance/class-summary?from=${from}&to=${to}`, {
          headers: { 'X-Email': email }
        });
        if (res.ok) {
          const rows = await res.json();
          setAttSummary(rows);
        }
      } catch {}
    })();
  }, [base, email, from, to]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${base}/analytics/marks/summary`, {
          headers: { 'X-Email': email }
        });
        if (res.ok) {
          const rows = await res.json();
          setMarksSummary(rows);
        }
      } catch {}
    })();
  }, [base, email]);

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams({ from, to, threshold: String(riskThresholdAtt) });
        const res = await fetch(`${base}/analytics/attendance/at-risk?${params.toString()}`, {
          headers: { 'X-Email': email }
        });
        if (res.ok) setAtRiskAttendance(await res.json());
      } catch {}
    })();
  }, [base, email, from, to, riskThresholdAtt]);

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams({ threshold: String(riskThresholdMarks) });
        if (distSubject) params.append('subject', distSubject);
        const res = await fetch(`${base}/analytics/marks/at-risk?${params.toString()}`, { headers: { 'X-Email': email } });
        if (res.ok) setAtRiskMarks(await res.json());
      } catch {}
    })();
  }, [base, email, riskThresholdMarks, distSubject]);

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams();
        if (distSubject) params.append('subject', distSubject);
        const res = await fetch(`${base}/analytics/marks/distribution?${params.toString()}`, { headers: { 'X-Email': email } });
        if (res.ok) setDistribution(await res.json());
      } catch {}
    })();
  }, [base, email, distSubject]);

  const avgAttendance = useMemo(() => {
    if (attSummary.length === 0) return 0;
    const percents = attSummary.map(r => (r.total ? (r.present * 100) / r.total : 0));
    return Math.round(percents.reduce((a, b) => a + b, 0) / percents.length);
  }, [attSummary]);

  const workingDays = useMemo(() => {
    const start = new Date(from);
    const end = new Date(to);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(diff, 0);
  }, [from, to]);

  const totalClasses = useMemo(() => attSummary.length, [attSummary]);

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
              <h1 className="text-xl font-bold">Reports & Analytics</h1>
              <p className="text-sm text-muted-foreground">Insights and trends</p>
            </div>
          </div>
          <Button onClick={logout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Date Range Selector */}
        <div className="mb-8">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Attendance
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{avgAttendance}%</div>
              <Progress value={avgAttendance} className="mt-2" />
              <p className="text-sm text-muted-foreground mt-2">+2% from last month</p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Classes
              </CardTitle>
              <BookOpen className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalClasses}</div>
              <p className="text-sm text-muted-foreground mt-2">Across all subjects</p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Working Days
              </CardTitle>
              <Calendar className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{workingDays}</div>
              <p className="text-sm text-muted-foreground mt-2">This month</p>
            </CardContent>
          </Card>
        </div>

        {/* Subject-wise Marks Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Subject-wise Marks Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {marksSummary.map((m, i) => {
                const percent = m.max_marks ? Math.round((Number(m.avg_marks) * 100) / Number(m.max_marks)) : 0;
                return (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{m.subject}</span>
                      <span className="text-sm text-muted-foreground">n={m.count}</span>
                      <span className="text-sm font-semibold">{percent}%</span>
                    </div>
                    <Progress value={percent} className="h-3" />
                  </div>
                );
              })}
              {marksSummary.length === 0 && (
                <div className="text-sm text-muted-foreground">No marks data yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* At-Risk Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Card>
            <CardHeader>
              <CardTitle>At-Risk (Attendance)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm text-muted-foreground">Threshold %</span>
                <input type="number" className="w-24 border rounded px-2 py-1 bg-background" value={riskThresholdAtt}
                       onChange={(e) => setRiskThresholdAtt(Number(e.target.value || 0))} />
              </div>
              <div className="space-y-2">
                {atRiskAttendance.map((r, i) => {
                  const percent = r.total ? Math.round((r.present * 100) / r.total) : 0;
                  return (
                    <div key={i} className="flex items-center justify-between text-sm border rounded px-3 py-2">
                      <span>{r.name} ({r.class}-{r.section})</span>
                      <span className="text-muted-foreground">{r.present}/{r.total}</span>
                      <span className="font-semibold">{percent}%</span>
                    </div>
                  );
                })}
                {atRiskAttendance.length === 0 && <div className="text-sm text-muted-foreground">No students below threshold.</div>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>At-Risk (Marks)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm text-muted-foreground">Threshold %</span>
                <input type="number" className="w-24 border rounded px-2 py-1 bg-background" value={riskThresholdMarks}
                       onChange={(e) => setRiskThresholdMarks(Number(e.target.value || 0))} />
                <span className="text-sm text-muted-foreground">Subject</span>
                <input type="text" className="w-48 border rounded px-2 py-1 bg-background" value={distSubject}
                       onChange={(e) => setDistSubject(e.target.value)} placeholder="All" />
              </div>
              <div className="space-y-2">
                {atRiskMarks.map((r, i) => (
                  <div key={i} className="flex items-center justify-between text-sm border rounded px-3 py-2">
                    <span>{r.name} ({r.class}-{r.section}) • {r.subject}</span>
                    <span className="text-muted-foreground">{r.marks_obtained}/{r.max_marks}</span>
                    <span className="font-semibold">{Math.round(r.percent)}%</span>
                  </div>
                ))}
                {atRiskMarks.length === 0 && <div className="text-sm text-muted-foreground">No students below threshold.</div>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Subject Distribution Histogram */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Subject Distribution (Marks)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm text-muted-foreground">Subject</span>
              <input type="text" className="w-48 border rounded px-2 py-1 bg-background" value={distSubject}
                     onChange={(e) => setDistSubject(e.target.value)} placeholder="All" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {distribution.map((b, i) => (
                <div key={i} className="p-3 border rounded">
                  <div className="text-sm text-muted-foreground mb-2">{b.bucket}</div>
                  <div className="h-2 bg-muted rounded overflow-hidden">
                    <div className="h-2 bg-primary" style={{ width: `${Math.min(100, b.count * 10)}%` }} />
                  </div>
                  <div className="mt-2 text-sm font-medium">{b.count}</div>
                </div>
              ))}
              {distribution.length === 0 && <div className="text-sm text-muted-foreground">No data.</div>}
            </div>
          </CardContent>
        </Card>

        {/* Class-wise Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Class-wise Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attSummary.map((data, index) => {
                const percent = data.total ? Math.round((data.present * 100) / data.total) : 0;
                return (
                <Card key={index} className="hover-lift">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold">Class {data.class}-{data.section}</h4>
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Attendance</span>
                        <span className="font-medium">{percent}%</span>
                      </div>
                      <Progress value={percent} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Present / Total</span>
                        <span className="font-medium">{data.present} / {data.total}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );})}
              {attSummary.length === 0 && (
                <div className="text-sm text-muted-foreground">No attendance data for selected range.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
