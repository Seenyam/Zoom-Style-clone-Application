import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { MainLayout } from "./components/layout/MainLayout.jsx";
import { CreateMeeting } from "./pages/CreateMeeting.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Home } from "./pages/Home.jsx";
import { JoinMeeting } from "./pages/JoinMeeting.jsx";
import { Login } from "./pages/Login.jsx";
import { MeetingRoom } from "./pages/MeetingRoom.jsx";
import { Profile } from "./pages/Profile.jsx";
import { Signup } from "./pages/Signup.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create" element={<CreateMeeting />} />
          <Route path="/join" element={<JoinMeeting />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/meeting/:roomId" element={<MeetingRoom />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
