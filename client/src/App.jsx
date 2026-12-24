import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Loader from './components/ui/Loader.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Students = lazy(() => import('./pages/Students.jsx'));
const Teachers = lazy(() => import('./pages/Teachers.jsx'));
const Academics = lazy(() => import('./pages/Academics.jsx'));
const Attendance = lazy(() => import('./pages/Attendance.jsx'));
const Fees = lazy(() => import('./pages/Fees.jsx'));
const Exams = lazy(() => import('./pages/Exams.jsx'));
const Timetable = lazy(() => import('./pages/Timetable.jsx'));
const Announcements = lazy(() => import('./pages/Announcements.jsx'));
const Messages = lazy(() => import('./pages/Messages.jsx'));
const Reports = lazy(() => import('./pages/Reports.jsx'));
const Users = lazy(() => import('./pages/Users.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
import NotFound from './pages/NotFound.jsx';

const STAFF = ['admin', 'teacher'];
const guard = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Suspense fallback={<Loader full />}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={guard(STAFF, <Students />)} />
        <Route path="/teachers" element={guard(STAFF, <Teachers />)} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/fees" element={guard(['admin', 'student'], <Fees />)} />
        <Route path="/exams" element={<Exams />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/reports" element={guard(STAFF, <Reports />)} />
        <Route path="/users" element={guard(['admin'], <Users />)} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
