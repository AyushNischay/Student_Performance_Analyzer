import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Row {
  exam_id: string;
  exam_name: string;
  date: string;
  term?: string;
  subject: string;
  marks_obtained: number;
  max_marks: number;
}

export default function StudentMarks() {
  const { user } = useAuth();
  const email = user?.email || '';
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';

  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${base}/marks`, { headers: { 'X-Email': email } });
        if (res.ok) {
          const data = await res.json();
          setRows(data as Row[]);
        }
      } catch {}
    })();
  }, [base, email]);

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [rows]);

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>My Marks</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Exam</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Marks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>{r.date}</TableCell>
                  <TableCell>{r.exam_name}</TableCell>
                  <TableCell>{r.term || '-'}</TableCell>
                  <TableCell>{r.subject}</TableCell>
                  <TableCell>{r.marks_obtained} / {r.max_marks}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
