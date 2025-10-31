import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GraduationCap, LogOut, Search, Users, TrendingUp, Award } from 'lucide-react';
import { mockStudents, mockSubjects } from '@/data/mockData';

export default function TeacherDashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(mockStudents[0].id);

  const student = mockStudents.find((s) => s.id === selectedStudent);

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
          <Button onClick={logout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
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
                {mockStudents.map((s) => (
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
                    Attendance
                  </CardTitle>
                  <Users className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{student.attendance}%</div>
                  <Progress value={student.attendance} className="mt-2" />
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
                    onClick={() => navigate('/admin/teachers')}
                    variant="outline"
                    size="lg"
                  >
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Admin: Manage Teachers
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate('/teacher/students')}
                  className="gradient-primary"
                  size="lg"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Manage All Students
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
