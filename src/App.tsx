import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { api } from "../convex/_generated/api";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { UserDashboard } from "./components/UserDashboard";
import { TherapistDashboard } from "./components/TherapistDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { ModeratorDashboard } from "./components/ModeratorDashboard";
import { RoleSelection } from "./components/RoleSelection";
import { TherapistSetup } from "./components/TherapistSetup";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { motion } from "framer-motion";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainApp />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Routes>
      <Toaster />
    </Router>
  );
}

function MainApp() {
  const loggedInUser = useQuery(api.users.getCurrentUser);

  return (
    <>
      <Unauthenticated>
        <LandingPage />
      </Unauthenticated>

      <Authenticated>
        <div className="min-h-screen bg-gray-50">
          <Content loggedInUser={loggedInUser} />
        </div>
      </Authenticated>
    </>
  );
}

function Content({ loggedInUser }: { loggedInUser: any }) {
  const therapistProfile = useQuery(
    api.therapists.getCurrentTherapistProfile,
    loggedInUser?.profile?.role === "therapist" ? {} : "skip"
  );

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <motion.div
          className="rounded-full h-12 w-12 border-4 border-t-blue-600 border-r-indigo-600 border-b-purple-600 border-l-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  if (!loggedInUser?.profile) {
    return <RoleSelection />;
  }

  if (loggedInUser.profile.role === "therapist" && !therapistProfile) {
    return <TherapistSetup />;
  }

  return <RoleDashboard user={loggedInUser} />;
}

function RoleDashboard({ user }: { user: any }) {
  const role = user.profile?.role;

  switch (role) {
    case "user":
      return <UserDashboard />;
    case "therapist":
      return <TherapistDashboard />;
    case "moderator":
      return <ModeratorDashboard />;
    case "admin":
      return <AdminDashboard />;
    default:
      return <RoleSelection />;
  }
}
