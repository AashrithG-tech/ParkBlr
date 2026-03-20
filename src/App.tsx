import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { AppDashboard } from './pages/AppDashboard';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white dark:bg-zinc-950">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<AppDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}
