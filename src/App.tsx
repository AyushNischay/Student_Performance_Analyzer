import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentManagement from "./pages/StudentManagement";
import StudyMaterials from "./pages/StudyMaterials";
import AttendanceManagement from "./pages/AttendanceManagement";
import ReportsAnalytics from "./pages/ReportsAnalytics";
import MarksEntry from "./pages/MarksEntry";
import StudentMarks from "./pages/StudentMarks";
import TeacherManagement from "./pages/TeacherManagement";
import Unauthorized from "./pages/Unauthorized";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import CompleteStudentProfile from "./pages/CompleteStudentProfile";
import CompleteTeacherProfile from "./pages/CompleteTeacherProfile";

const queryClient = new QueryClient();

const AppLayout = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
      { path: "unauthorized", element: <Unauthorized /> },
      { path: "admin", element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        )
      },
      // Student Routes
      { path: "student/dashboard", element: (
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        )
      },
      { path: "student/complete-profile", element: (
          <ProtectedRoute allowedRoles={['student']}>
            <CompleteStudentProfile />
          </ProtectedRoute>
        )
      },
      { path: "student/study-materials", element: (
          <ProtectedRoute allowedRoles={['student']}>
            <StudyMaterials />
          </ProtectedRoute>
        )
      },
      // Teacher Routes
      { path: "teacher/dashboard", element: (
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <TeacherDashboard />
          </ProtectedRoute>
        )
      },
      { path: "teacher/complete-profile", element: (
          <ProtectedRoute allowedRoles={['teacher']}>
            <CompleteTeacherProfile />
          </ProtectedRoute>
        )
      },
      { path: "teacher/students", element: (
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <StudentManagement />
          </ProtectedRoute>
        )
      },
      { path: "teacher/attendance", element: (
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <AttendanceManagement />
          </ProtectedRoute>
        )
      },
      { path: "teacher/reports", element: (
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <ReportsAnalytics />
          </ProtectedRoute>
        )
      },
      { path: "teacher/marks", element: (
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <MarksEntry />
          </ProtectedRoute>
        )
      },
      // Admin Routes
      { path: "admin/students", element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <StudentManagement />
          </ProtectedRoute>
        )
      },
      { path: "admin/teachers", element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <TeacherManagement />
          </ProtectedRoute>
        )
      },
      { path: "student/marks", element: (
          <ProtectedRoute allowedRoles={['student']}>
            <StudentMarks />
          </ProtectedRoute>
        )
      },
      { path: "*", element: <NotFound /> },
    ]
  }
]);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
