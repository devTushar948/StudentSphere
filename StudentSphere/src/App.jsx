import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import IdeasHubPage from "./pages/IdeasHubPage";
import IdeaDetailsPage from "./pages/IdeaDetailsPage";
import IdeaDiscussionPage from "./pages/IdeaDiscussionPage";
import SubmitIdeaPage from "./pages/SubmitIdeaPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminUserManagePage from "./pages/AdminUserManagePage";
import AdminEditUserPage from "./pages/AdminEditUserPage";
import AdminQuizzesPage from "./pages/AdminQuizzesPage";
import AdminAddQuizPage from "./pages/AdminAddQuizPage";
import AdminEditQuizPage from "./pages/AdminEditQuizPage";
import AdminCategoryTopicsPage from "./pages/AdminCategoryTopicsPage";
import AdminIdeasPage from "./pages/AdminIdeasPage";
import AdminEditIdeaPage from "./pages/AdminEditIdeaPage";
import AdminProfilePage from "./pages/AdminProfilePage";
import AdminProfileEditPage from "./pages/AdminProfileEditPage";
import ProfilePage from "./pages/ProfilePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import EditProfilePage from "./pages/EditProfilePage";
import QuizArenaPage from "./pages/QuizArenaPage";
import QuizScreenPage from "./pages/QuizScreenPage";
import QuizCategoryPage from "./pages/QuizCategoryPage";
import QuizCategoriesPage from "./pages/QuizCategoriesPage";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import OtpVerificationPage from "./pages/OtpVerificationPage";
import CheckEmailPage from "./pages/CheckEmailPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AdminResetPasswordPage from "./pages/AdminResetPasswordPage";
import RegisterPage from "./pages/RegisterPage";
import StudentRegisterPage from "./pages/StudentRegisterPage";
import MentorRegisterPage from "./pages/MentorRegisterPage";
import MentorPage from "./pages/MentorPage";
import MentorProfilePage from "./pages/MentorProfilePage";
import MentorProfileEditPage from "./pages/MentorProfileEditPage";
import MentorSessionBookingPage from "./pages/MentorSessionBookingPage";
import MentorSessionDetailsPage from "./pages/MentorSessionDetailsPage";
import MentorSessionPaymentPage from "./pages/MentorSessionPaymentPage";
import NotificationsPage from "./pages/NotificationsPage";
import MessagesPage from "./pages/MessagesPage";
import { getUserRole, isAuthenticated } from "./utils/auth";
import "./App.css";

function getDefaultRouteForRole(role) {
  if (role === "admin") {
    return "/admin/dashboard";
  }

  if (role === "mentor") {
    return "/mentor/me";
  }

  return "/profile";
}

function ProtectedRoute({ children, message = "Please login to continue." }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message,
        }}
      />
    );
  }

  return children;
}

function RoleProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: "Please login to continue.",
        }}
      />
    );
  }

  const role = getUserRole();
  if (!allowedRoles.includes(role)) {
    return <Navigate to={getDefaultRouteForRole(role)} replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/ideas-hub" element={<IdeasHubPage />} />
        <Route path="/ideas-hub/:ideaSlug" element={<IdeaDetailsPage />} />
        <Route
          path="/ideas-hub/:ideaSlug/discussion"
          element={<IdeaDiscussionPage />}
        />
        <Route
          path="/ideas-hub/submit"
          element={
            <ProtectedRoute message="Please login to post an idea.">
              <SubmitIdeaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboardPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminUserManagePage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:userId/edit"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminEditUserPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminQuizzesPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes/new"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminAddQuizPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes/category/:categoryId"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminCategoryTopicsPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes/:quizId/edit"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminEditQuizPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/ideas"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminIdeasPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/ideas/:ideaId/edit"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminEditIdeaPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminProfilePage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/admin/profile/edit"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <AdminProfileEditPage />
            </RoleProtectedRoute>
          }
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userSlug" element={<ProfilePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route
          path="/messages"
          element={
            <ProtectedRoute message="Please login to view your messages.">
              <MessagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute message="Please login to view your notifications.">
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/edit-profile" element={<EditProfilePage />} />
        <Route path="/quiz" element={<QuizArenaPage />} />
        <Route path="/quiz/categories" element={<QuizCategoriesPage />} />
        <Route
          path="/quiz/category/:categorySlug"
          element={<QuizCategoryPage />}
        />
        <Route
          path="/quiz/session"
          element={
            <ProtectedRoute>
              <QuizScreenPage />
            </ProtectedRoute>
          }
        />
        <Route path="/mentor" element={<MentorPage />} />
        <Route path="/mentor/:mentorSlug" element={<MentorProfilePage />} />
        <Route
          path="/mentor/edit-profile"
          element={
            <RoleProtectedRoute allowedRoles={["mentor"]}>
              <MentorProfileEditPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/mentor/:mentorSlug/book-session"
          element={
            <ProtectedRoute>
              <MentorSessionBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/:mentorSlug/book-session/details"
          element={
            <ProtectedRoute>
              <MentorSessionDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor/:mentorSlug/book-session/payment"
          element={
            <ProtectedRoute>
              <MentorSessionPaymentPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-otp" element={<OtpVerificationPage />} />
        <Route
          path="/forgot-password/check-email"
          element={<CheckEmailPage />}
        />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route
          path="/admin/reset-password"
          element={<AdminResetPasswordPage />}
        />
        <Route
          path="/admin/reset-password/:token"
          element={<AdminResetPasswordPage />}
        />
        <Route
          path="/register"
          element={<Navigate to="/register-student" replace />}
        />
        <Route path="/register-student" element={<StudentRegisterPage />} />
        <Route path="/register-mentor" element={<MentorRegisterPage />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
