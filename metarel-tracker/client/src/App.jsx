import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Leads from './pages/Leads'
import Owners from './pages/Owners'
import Matches from './pages/Matches'
import FollowUps from './pages/FollowUps'
import AddLead from './pages/AddLead'
import AddOwner from './pages/AddOwner'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/new" element={<AddLead />} />
          <Route path="/owners" element={<Owners />} />
          <Route path="/owners/new" element={<AddOwner />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/followups" element={<FollowUps />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

