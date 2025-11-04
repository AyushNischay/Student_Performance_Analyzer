import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function CompleteTeacherProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    status: 'active' as 'active' | 'inactive',
    subjects: '' as string,
    assignments: [] as string[],
  });

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        status: form.status,
        subjects: form.subjects.split(',').map(s => s.trim()).filter(Boolean),
        assignments: form.assignments,
      };
      const res = await fetch(`${base}/teachers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const msg = await res.text();
        toast.error(msg || 'Failed to create teacher profile');
        return;
      }
      toast.success('Profile created');
      navigate('/teacher/dashboard', { replace: true });
    } catch {
      toast.error('Network error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-primary p-4">
      <Card className="w-full max-w-3xl shadow-2xl">
        <CardHeader>
          <CardTitle>Complete Teacher Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => set('status', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="subjects">Subjects (comma separated)</Label>
              <Input id="subjects" value={form.subjects} onChange={(e) => set('subjects', e.target.value)} />
            </div>
          </div>
          <Button className="w-full mt-6 gradient-primary" onClick={submit}>Save Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
}
