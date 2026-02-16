import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/Admin/UserManagement';
import ProjectManagement from './pages/Admin/ProjectManagement'; 
import MyTasks from './pages/Engineer/MyTasks'; // The reporting page we just built

// MANAGER PAGES
import ProjectHub from './pages/Manager/ProjectHub'; 
import TeamAllocation from './pages/Manager/TeamAllocation';
import BuildTeam from './pages/Manager/BuildTeam';

// TEAM LEAD PAGES (New Imports)
import TeamLeadProjects from './pages/TeamLead/TeamLeadProjects';
import TaskPlanning from './pages/TeamLead/TaskPlanning';
import TeamFeed from './pages/TeamLead/TeamFeed';

// ENGINEER PAGES
import EngineerDashboard from './pages/Engineer/EngineerDashboard';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  // role is available here if you need to do conditional logic, 
  // but the Sidebar usually handles the link visibility.
  const role = localStorage.getItem('role');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/*" element={
          <ProtectedRoute>
            <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
              
              {/* FIXED SIDEBAR WIDTH */}
              <div style={{ width: '280px', flexShrink: 0 }}>
                <Sidebar />
              </div>

              {/* MAIN CONTENT AREA */}
              <main style={{ flex: 1, height: '100vh', overflowY: 'auto', backgroundColor: '#f1f5f9', padding: '40px' }}>
                <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  
                  {/* ADMIN ROUTES */}
                  <Route path="/admin/users" element={<UserManagement />} />
                  <Route path="/admin/projects" element={<ProjectManagement />} />
                  
                  {/* MANAGER ROUTES */}
                  <Route path="/manager/projects" element={<ProjectHub />} />
                  <Route path="/manager/team-allocation/:projectId" element={<TeamAllocation />} />
                  <Route path="/manager/build-team" element={<BuildTeam />} />

                  {/* TEAM LEAD ROUTES (Added These) */}
                  <Route path="/teamlead/projects" element={<TeamLeadProjects />} />
                  <Route path="/teamlead/tasks/:projectId" element={<TaskPlanning />} />
                  <Route path="/teamlead/team-feed" element={<TeamFeed />} />
                  

                  {/* ENGINEER ROUTES */}
                  <Route path="/my-tasks" element={<MyTasks />} /> {/* UPDATED: Points to our new reporting component */}
<Route path="/engineer/dashboard" element={<EngineerDashboard />} />

                  {/* DEFAULT REDIRECT */}
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </main>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;