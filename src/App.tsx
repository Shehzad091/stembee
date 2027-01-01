import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import BookingConfirmation from './pages/BookingConfirmation';
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from '@/components/ProtectedRoute';


// Pages
import Index from '@/pages/Index';
import Courses from '@/pages/Courses';
import AboutUs from '@/pages/AboutUs';
import Services from '@/pages/Services';
import Blog from '@/pages/Blog';
import BlogPost from '@/pages/BlogPost';
import Contact from '@/pages/Contact';
import BookTrial from '@/pages/BookTrial';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import Testimonials from '@/pages/Testimonials';
import NotFound from '@/pages/NotFound';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import BeeBotPage from '@/pages/BeeBotPage';
import Quizzes from '@/pages/Quizzes';
import WorkshopDetails from '@/pages/workshops';
// Course Pages
import BeginnerBee from '@/pages/courses/BeginnerBee';
import JuniorCoder from '@/pages/courses/JuniorCoder';
import ProCoder from '@/pages/courses/ProCoder';
import MasterBuilder from '@/pages/courses/MasterBuilder';
import ExplorerDev from '@/pages/courses/ExplorerDev';
import WebDevelopment from '@/pages/courses/WebDevelopment';
import GameDevelopment from '@/pages/courses/GameDevelopment';
import AiMachineLearning from '@/pages/courses/AiMachineLearning';
import AiAssistedWebDev from '@/pages/courses/AiAssistedWebDev';

// 🚀 1. ADD THE IMPORT FOR YOUR NEW PAGE
import RoboticsForSchools from '@/pages/RoboticsForSchools';
import workshops from '@/pages/workshops';
import AiKidsWorkshop from '@/pages/AiKidsWorkshop';
import WorkshopsIndex from '@/pages/WorkshopsIndex';
import WorkshopDetail from '@/pages/WorkshopDetail';
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminOverview from '@/pages/admin/AdminOverview';
import AdminEnrollments from '@/pages/admin/AdminEnrollments';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminCourses from '@/pages/admin/AdminCourses';
import AdminBatches from '@/pages/admin/AdminBatches';
import AdminWorkshops from '@/pages/admin/AdminWorkshops';
import AdminTrials from '@/pages/admin/AdminTrials';
import AdminLearn from '@/pages/admin/AdminLearn';
import AdminLearnCourse from '@/pages/admin/AdminLearnCourse';
import AdminLearnAccess from '@/pages/admin/AdminLearnAccess';
import AdminLearnProjects from '@/pages/admin/AdminLearnProjects';
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <ScrollToTop /> {/* <-- Add it here */}
            <div className="min-h-screen bg-background text-foreground">
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/services" element={<Services />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/book-trial" element={<BookTrial />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/testimonials" element={<Testimonials />} />
                <Route path="/beebot" element={<BeeBotPage />} />
                <Route path="/quizzes" element={<Quizzes />} />
                <Route path="/confirmation" element={<BookingConfirmation />} />
                
                {/* 🚀 2. ADD THE ROUTE FOR YOUR NEW PAGE */}
                <Route path="/robotics-for-schools" element={<RoboticsForSchools />} />
                <Route path="/workshop-details" element={<WorkshopDetails />} />
                <Route path="/workshops" element={<WorkshopsIndex />} />
                <Route path="/workshops/ai-ml-workshop-for-kids" element={<AiKidsWorkshop />} />
                <Route
                  path="/workshops/ai-machine-learning-for-kids"
                  element={<Navigate to="/workshops/ai-ml-workshop-for-kids" replace />}
                />
                <Route path="/workshops/:slug" element={<WorkshopDetail />} />
                 <Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>

                {/* Admin console: the route guard is for navigation; the database decides what an account can do. */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverview />} />
                  <Route path="enrollments" element={<AdminEnrollments />} />
                  <Route path="students" element={<AdminStudents />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="courses" element={<AdminCourses />} />
                  <Route path="batches" element={<AdminBatches />} />
                  <Route path="workshops" element={<AdminWorkshops />} />
                  <Route path="trials" element={<AdminTrials />} />
                  <Route path="learn" element={<AdminLearn />} />
                  <Route path="learn/access" element={<AdminLearnAccess />} />
                  <Route path="learn/projects" element={<AdminLearnProjects />} />
                  <Route path="learn/:courseId" element={<AdminLearnCourse />} />
                </Route>

                {/* Course Routes */}
                <Route path="/courses/beginner-bee" element={<BeginnerBee />} />
                <Route path="/courses/junior-coder" element={<JuniorCoder />} />
                <Route path="/courses/pro-coder" element={<ProCoder />} />
                <Route path="/courses/master-builder" element={<MasterBuilder />} />
                <Route path="/courses/explorer-dev" element={<ExplorerDev />} />
                <Route path="/courses/web-development" element={<WebDevelopment />} />
                <Route path="/courses/game-development" element={<GameDevelopment />} />
                <Route path="/courses/ai-machine-learning" element={<AiMachineLearning />} />
                <Route path="/courses/ai-assisted-web-dev" element={<AiAssistedWebDev />} />
                
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Toaster />
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
