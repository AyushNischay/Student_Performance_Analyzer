import { useEffect, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, LogOut, Plus, Edit, Users } from 'lucide-react';
import { Teacher } from '@/data/mockData';

import { toast } from 'sonner';

export default function TeacherManagement() {
  const { logout, user } = useAuth();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<Partial<Teacher>>({ subjects: [], assignments: [], status: 'active' });
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${base}/teachers`);
        if (res.ok) {
          const data = await res.json();
          setTeachers(data);
        }
      } catch {}
    };
    load();
  }, [base]);

  const sectionBatchOptions = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).flatMap(sec => [`${sec}1`, `${sec}2`]);

  const filteredTeachers = teachers.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.subjects.join(',').toLowerCase().includes(q) ||
      t.assignments.join(',').toLowerCase().includes(q)
    );
  });

  const openAdd = () => {
    setFormData({ name: '', email: '', phone: '', subjects: [], assignments: [], status: 'active' });
    setIsAddDialogOpen(true);
  };

  const handleAdd = async () => {
    try {
      const payload = {
        name: formData.name || '',
        email: formData.email || '',
        phone: formData.phone || '',
        subjects: (formData.subjects as string[]) || [],
        assignments: (formData.assignments as string[]) || [],
        status: (formData.status as 'active' | 'inactive') || 'active',
      };
      const res = await fetch(`${base}/teachers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed');
      const created: Teacher = await res.json();
      setTeachers([...teachers, created]);
      setIsAddDialogOpen(false);
      setFormData({});
      toast.success('Teacher added!');
    } catch {
      toast.error('Failed to add teacher');
    }
  };

  const openEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setFormData(t);
    setIsEditDialogOpen(true);
  };

  const handleEdit = async () => {
    if (!editingTeacher) return;
    try {
      const updated = { ...editingTeacher, ...(formData as Teacher) } as Teacher;
      await fetch(`${base}/teachers/${editingTeacher.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      setTeachers(teachers.map((t) => (t.id === editingTeacher.id ? updated : t)));
      setIsEditDialogOpen(false);
      setEditingTeacher(null);
      setFormData({});
      toast.success('Teacher updated!');
    } catch {
      toast.error('Failed to update teacher');
    }
  };

  const parseSubjects = (str: string) => str.split(',').map(s => s.trim()).filter(Boolean);
  const toggleAssignment = (code: string) => {
    const current = new Set((formData.assignments as string[]) || []);
    if (current.has(code)) current.delete(code); else current.add(code);
    setFormData({ ...formData, assignments: Array.from(current) });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Teacher Management</h1>
              <p className="text-sm text-muted-foreground">Assign teachers to sections and batches</p>
            </div>
          </div>
          <Button onClick={logout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="mb-8">
          <CardContent className="pt-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name, email, subject, assignment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gradient-primary" onClick={openAdd} disabled={user?.role !== 'admin'}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Teacher
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Teacher</DialogTitle>
                  <DialogDescription>Enter teacher information and assignments.</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm" htmlFor="name">Name</label>
                    <Input id="name" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm" htmlFor="email">Email</label>
                    <Input id="email" type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm" htmlFor="phone">Phone</label>
                    <Input id="phone" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm" htmlFor="subjects">Subjects (comma separated)</label>
                    <Input id="subjects" value={(formData.subjects as string[])?.join(', ') || ''} onChange={(e) => setFormData({ ...formData, subjects: parseSubjects(e.target.value) })} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm">Assignments (SectionBatch)</label>
                    <div className="flex flex-wrap gap-2">
                      {sectionBatchOptions.map((code) => (
                        <Button key={code} type="button" variant={(formData.assignments as string[] | undefined)?.includes(code) ? 'default' : 'outline'} size="sm" onClick={() => toggleAssignment(code)}>
                          {code}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm">Status</label>
                    <Select value={(formData.status as 'active' | 'inactive') || 'active'} onValueChange={(v) => setFormData({ ...formData, status: v as any })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="gradient-primary w-full" onClick={handleAdd} disabled={user?.role !== 'admin'}>
                  Save Teacher
                </Button>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((t) => (
            <Card key={t.id} className="hover-lift">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">{t.name}</h3>
                  </div>
                  <Badge className={t.status === 'active' ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'}>
                    {t.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{t.email} • {t.phone}</p>
                <div className="text-sm mb-2">
                  <span className="text-muted-foreground">Subjects:</span> {t.subjects.join(', ')}
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {t.assignments.map((a, i) => (
                    <Badge key={i} variant="secondary">{a}</Badge>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={() => openEdit(t)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Teacher</DialogTitle>
              <DialogDescription>Update teacher information and assignments.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm" htmlFor="e-name">Name</label>
                <Input id="e-name" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm" htmlFor="e-email">Email</label>
                <Input id="e-email" type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm" htmlFor="e-phone">Phone</label>
                <Input id="e-phone" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm" htmlFor="e-subjects">Subjects (comma separated)</label>
                <Input id="e-subjects" value={(formData.subjects as string[])?.join(', ') || ''} onChange={(e) => setFormData({ ...formData, subjects: parseSubjects(e.target.value) })} />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm">Assignments (SectionBatch)</label>
                <div className="flex flex-wrap gap-2">
                  {sectionBatchOptions.map((code) => (
                    <Button key={code} type="button" variant={(formData.assignments as string[] | undefined)?.includes(code) ? 'default' : 'outline'} size="sm" onClick={() => toggleAssignment(code)}>
                      {code}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm">Status</label>
                <Select value={(formData.status as 'active' | 'inactive') || 'active'} onValueChange={(v) => setFormData({ ...formData, status: v as any })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="gradient-primary w-full" onClick={handleEdit}>Save Changes</Button>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}