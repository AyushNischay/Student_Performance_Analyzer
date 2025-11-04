import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function CompleteStudentProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    dob: '',
    bloodGroup: 'O+',
    address: '',
    class: '11',
    rollNumber: '',
    section: 'A',
    admissionDate: new Date().toISOString().slice(0,10),
    parentName: '',
    parentContact: '',
    status: 'active',
    attendance: 0,
    averageMarks: 0,
    rank: 0,
    cgpa: 0.0,
  });

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    try {
      const res = await fetch(`${base}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const msg = await res.text();
        toast.error(msg || 'Failed to create student profile');
        return;
      }
      const created = await res.json();
      toast.success('Profile created');
      navigate('/student/dashboard', { replace: true, state: { student: created } });
    } catch {
      toast.error('Network error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-primary p-4">
      <Card className="w-full max-w-3xl shadow-2xl">
        <CardHeader>
          <CardTitle>Complete Student Profile</CardTitle>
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
              <Label htmlFor="dob">Date of Birth</Label>
              <Input id="dob" type="date" value={form.dob} onChange={(e) => set('dob', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <Input id="bloodGroup" value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={form.address} onChange={(e) => set('address', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Class</Label>
              <Select value={form.class} onValueChange={(v) => set('class', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="11">11</SelectItem>
                  <SelectItem value="12">12</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="section">Section</Label>
              <Select value={form.section} onValueChange={(v) => set('section', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map((sec) => (
                    <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="roll">Roll Number</Label>
              <Input id="roll" value={form.rollNumber} onChange={(e) => set('rollNumber', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admission">Admission Date</Label>
              <Input id="admission" type="date" value={form.admissionDate} onChange={(e) => set('admissionDate', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pname">Parent/Guardian Name</Label>
              <Input id="pname" value={form.parentName} onChange={(e) => set('parentName', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pcontact">Parent Contact</Label>
              <Input id="pcontact" value={form.parentContact} onChange={(e) => set('parentContact', e.target.value)} />
            </div>
          </div>
          <Button className="w-full mt-6 gradient-primary" onClick={submit}>Save Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
}
