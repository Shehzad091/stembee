import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import ScrollToTop from "@/components/ScrollToTop";
import LearnLayout from "./LearnLayout";
import { LearnerProvider } from "./LearnerContext";
import LearnHome from "./pages/LearnHome";
import CoursePage from "./pages/CoursePage";
import LessonPage from "./pages/LessonPage";
import CertificatePage from "./pages/CertificatePage";

const queryClient = new QueryClient();

/** learn.thestembee.com: self-paced courses for kids. */
const LearnApp = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <LearnerProvider>
          <BrowserRouter>
            <ScrollToTop />
            <LearnLayout>
              <Routes>
                <Route path="/" element={<LearnHome />} />
                <Route path="/courses/:slug" element={<CoursePage />} />
                <Route path="/courses/:slug/lessons/:lessonId" element={<LessonPage />} />
                <Route path="/certificates/:code" element={<CertificatePage />} />
                <Route path="*" element={<LearnHome />} />
              </Routes>
            </LearnLayout>
            <Toaster />
          </BrowserRouter>
        </LearnerProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default LearnApp;
