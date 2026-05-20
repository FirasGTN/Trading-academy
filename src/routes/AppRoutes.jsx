import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "../components/AdminRoute";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminLayout from "../layouts/AdminLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import MainLayout from "../layouts/MainLayout";
import AdminCoursesPage from "../pages/admin/AdminCoursesPage";
import AdminOrdersPage from "../pages/admin/AdminOrdersPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import Analytics from "../pages/admin/Analytics";
import CheckoutPage from "../pages/CheckoutPage";
import CourseDetailsPage from "../pages/CourseDetailsPage";
import CoursePlayerPage from "../pages/CoursePlayerPage";
import CoursesPage from "../pages/CoursesPage";
import DashboardDownloadsPage from "../pages/DashboardDownloadsPage";
import DashboardHomePage from "../pages/DashboardHomePage";
import DashboardProfilePage from "../pages/DashboardProfilePage";
import DashboardProgressPage from "../pages/DashboardProgressPage";
import DashboardSettingsPage from "../pages/DashboardSettingsPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import RegisterPage from "../pages/RegisterPage";
const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<MainLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/course/:id" element={<CourseDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHomePage />} />
            <Route path="progress" element={<DashboardProgressPage />} />
            <Route path="downloads" element={<DashboardDownloadsPage />} />
            <Route path="profile" element={<DashboardProfilePage />} />
            <Route path="settings" element={<DashboardSettingsPage />} />
          </Route>
          <Route path="/checkout/:courseId" element={<CheckoutPage />} />
          <Route
            path="/learn/:courseId/:lessonId"
            element={<CoursePlayerPage />}
          />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminCoursesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="analytics" element={<Analytics/>} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;
