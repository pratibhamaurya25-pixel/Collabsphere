
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateProject from "./pages/CreateProject";
import ProjectDetails from "./pages/ProjectDetails";
import PublicProject from "./pages/PublicProject";
import Notes from "./pages/Notes";
import Files from "./pages/Files";
import Team from "./pages/Team";
import Analytics from "./pages/Analytics";
import Projects from "./pages/Projects";
import AIAssistant from "./pages/AIAssistant";
import Settings from "./pages/Settings";

import { AuthProvider } from "./context/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/public/project/:id" element={<PublicProject />} />

          {/* Protected Pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create-project" element={<CreateProject />} />
            <Route path="/project/:id" element={<ProjectDetails />} />
            <Route path="/project/:id/notes" element={<Notes />} />
            <Route path="/project/:id/files" element={<Files />} />
            <Route path="/team" element={<Team />} />
            <Route path="/project/:id/team" element={<Team />} />
            <Route path="/project/:id/analytics" element={<Analytics />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/project/:id/ai" element={<AIAssistant />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
