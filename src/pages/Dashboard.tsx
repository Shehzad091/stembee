import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Calendar,
  Award,
  TrendingUp,
  Star,
  CheckCircle,
  Clock,
  LogOut,
} from "lucide-react";

interface EnrolledCourse {
  id: string;
  name: string;
  progress: number;
  level: string;
  color: string;
}

interface Booking {
  id: string;
  date: string;
  time: string;
  status: "upcoming" | "completed" | "cancelled";
  instructorName: string;
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface Certificate {
  id: string;
  courseName: string;
  completedDate: string;
  grade: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(true);

  // Mock data
  const enrolledCourses: EnrolledCourse[] = [
    { id: "1", name: "Web Development", progress: 75, level: "Intermediate", color: "from-blue-400 to-blue-600" },
    { id: "2", name: "Python Basics", progress: 50, level: "Beginner", color: "from-green-400 to-green-600" },
    { id: "3", name: "AI & Machine Learning", progress: 30, level: "Advanced", color: "from-purple-400 to-purple-600" },
  ];

  const bookings: Booking[] = [
    { id: "1", date: "May 20, 2026", time: "2:00 PM", status: "upcoming", instructorName: "Ahmed Khan" },
    { id: "2", date: "May 18, 2026", time: "11:00 AM", status: "upcoming", instructorName: "Fatima Ali" },
    { id: "3", date: "May 15, 2026", time: "3:30 PM", status: "completed", instructorName: "Hassan Raza" },
  ];

  const badges: Badge[] = [
    { id: "1", name: "Quick Learner", icon: "⚡", description: "Completed 3 lessons in a week" },
    { id: "2", name: "Problem Solver", icon: "🧩", description: "Solved 10 coding challenges" },
    { id: "3", name: "Perfect Score", icon: "🎯", description: "Scored 100% on a quiz" },
    { id: "4", name: "Week Warrior", icon: "🔥", description: "7-day learning streak" },
  ];

  const certificates: Certificate[] = [
    { id: "1", courseName: "HTML & CSS Fundamentals", completedDate: "April 10, 2026", grade: "A+" },
    { id: "2", courseName: "JavaScript Basics", completedDate: "March 25, 2026", grade: "A" },
  ];

  const stats = {
    totalLessonsCompleted: 45,
    totalXP: 2350,
    currentStreak: 7,
    averageScore: 92,
  };

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
    } else {
      setLoading(false);
    }
  }, [navigate, user]);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex flex-col">
      <Navigation />

      <main className="flex-grow py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Welcome back, {user.name || "Student"}! 👋
              </h1>
              <p className="text-gray-600 mt-2">Here's your learning dashboard</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Lessons Completed</p>
                    <p className="text-3xl font-bold">{stats.totalLessonsCompleted}</p>
                  </div>
                  <BookOpen className="w-10 h-10 opacity-30" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Total XP Earned</p>
                    <p className="text-3xl font-bold">{stats.totalXP}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 opacity-30" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">Learning Streak</p>
                    <p className="text-3xl font-bold">{stats.currentStreak} days</p>
                  </div>
                  <div className="text-4xl">🔥</div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-100 text-sm">Average Score</p>
                    <p className="text-3xl font-bold">{stats.averageScore}%</p>
                  </div>
                  <Star className="w-10 h-10 opacity-30" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Courses & Bookings */}
            <div className="lg:col-span-2 space-y-8">
              {/* Course Progress */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-orange-600" />
                    Your Courses
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {enrolledCourses.map((course) => (
                    <div key={course.id} className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{course.name}</h3>
                          <p className="text-sm text-gray-600">{course.level}</p>
                        </div>
                        <Badge variant="outline">{course.progress}%</Badge>
                      </div>
                      <Progress value={course.progress} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Upcoming Bookings */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Your Classes
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <div>
                          <p className="font-semibold text-gray-900">{booking.instructorName}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {booking.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {booking.time}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant={booking.status === "upcoming" ? "default" : "secondary"}
                          className={
                            booking.status === "upcoming"
                              ? "bg-green-500"
                              : booking.status === "completed"
                                ? "bg-gray-400"
                                : "bg-red-400"
                          }
                        >
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Badges & Certificates */}
            <div className="space-y-8">
              {/* Badges & Achievements */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-purple-600" />
                    Badges Earned
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    {badges.map((badge) => (
                      <div
                        key={badge.id}
                        className="flex flex-col items-center text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200"
                      >
                        <div className="text-3xl mb-2">{badge.icon}</div>
                        <p className="font-semibold text-sm text-gray-900">{badge.name}</p>
                        <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Certificates */}
              <Card className="shadow-lg border-0">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-t-lg">
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-amber-600" />
                    Certificates
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-sm text-gray-900">{cert.courseName}</p>
                            <p className="text-xs text-gray-600 mt-1">{cert.completedDate}</p>
                          </div>
                          <Badge className="bg-amber-500">Grade: {cert.grade}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* User Info Card */}
              <Card className="shadow-lg border-0 bg-gradient-to-br from-gray-50 to-gray-100">
                <CardHeader>
                  <CardTitle className="text-lg">Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Email</p>
                    <p className="text-sm font-semibold text-gray-900 break-all">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Name</p>
                    <p className="text-sm font-semibold text-gray-900">{user.name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Member Since</p>
                    <p className="text-sm font-semibold text-gray-900">May 2026</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
