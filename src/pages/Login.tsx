import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const base = (import.meta as any).env?.VITE_API_URL ?? '/api';
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user || redirected) return;
    // Default navigation for already-authenticated users hitting login page
    const dashboardRoutes: any = {
      student: '/student/dashboard',
      teacher: '/teacher/dashboard',
      admin: '/admin'
    };
    navigate(dashboardRoutes[user.role], { replace: true });
  }, [isAuthenticated, user, navigate, redirected]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const loggedIn = await login(email, password);
    if (!loggedIn) {
      toast.error('Invalid credentials. Try: student@test.com / password');
      setIsLoading(false);
      return;
    }

    try {
      // decide route based on role and profile presence
      if (loggedIn.role === 'student') {
        const res = await fetch(`${base}/students/by-email?email=${encodeURIComponent(loggedIn.email)}`);
        if (res.status === 404) {
          navigate('/student/complete-profile', { replace: true });
          setRedirected(true);
          toast.success('Login successful! Please complete your profile.');
          setIsLoading(false);
          return;
        }
      } else if (loggedIn.role === 'teacher') {
        const res2 = await fetch(`${base}/teachers/by-email?email=${encodeURIComponent(loggedIn.email)}`);
        if (res2.status === 404) {
          navigate('/teacher/complete-profile', { replace: true });
          setRedirected(true);
          toast.success('Login successful! Please complete your profile.');
          setIsLoading(false);
          return;
        }
      }
      toast.success('Login successful!');
      const dashboardRoutes: any = {
        student: '/student/dashboard',
        teacher: '/teacher/dashboard',
        admin: '/admin'
      };
      navigate(dashboardRoutes[loggedIn.role], { replace: true });
      setRedirected(true);
    } catch {
      toast.success('Login successful!');
      const dashboardRoutes: any = {
        student: '/student/dashboard',
        teacher: '/teacher/dashboard',
        admin: '/admin'
      };
      navigate(dashboardRoutes[loggedIn.role], { replace: true });
      setRedirected(true);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-primary p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 rounded-full gradient-primary flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold">Welcome Back</CardTitle>
            <CardDescription className="text-base mt-2">
              Sign in to access your dashboard
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full gradient-primary" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Don’t have an account? <Link to="/signup" className="underline">Create one</Link>
            </p>
          </form>
          <div className="mt-6 p-4 bg-muted rounded-lg text-sm">
            <p className="font-medium mb-2">Demo Accounts:</p>
            <p className="text-muted-foreground">Student: student@test.com</p>
            <p className="text-muted-foreground">Teacher: teacher@test.com</p>
            <p className="text-muted-foreground">Admin: admin@test.com</p>
            <p className="text-muted-foreground mt-1">Password: password</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
