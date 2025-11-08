import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { followUpsAPI } from '../api/api'
import './Layout.css'

const Layout = ({ children }) => {
  const location = useLocation()
  const [upcomingFollowUps, setUpcomingFollowUps] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    fetchUpcomingFollowUps()
    const interval = setInterval(fetchUpcomingFollowUps, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [])

  const fetchUpcomingFollowUps = async () => {
    try {
      const response = await followUpsAPI.getUpcoming()
      setUpcomingFollowUps(response.data)
      
      // Show notification if there are upcoming follow-ups
      if (response.data.length > 0) {
        setShowNotifications(true)
      }
    } catch (error) {
      console.error('Error fetching upcoming follow-ups:', error)
    }
  }

  const isActive = (path) => location.pathname === path

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <h1>Metarel</h1>
            <span className="nav-subtitle">Lead Management System</span>
          </div>
          <div className="nav-links">
            <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>
              Dashboard
            </Link>
            <Link to="/leads" className={isActive('/leads') || isActive('/leads/new') ? 'active' : ''}>
              Leads
            </Link>
            <Link to="/owners" className={isActive('/owners') || isActive('/owners/new') ? 'active' : ''}>
              Owners
            </Link>
            <Link to="/matches" className={isActive('/matches') ? 'active' : ''}>
              Matches
            </Link>
            <Link to="/followups" className={isActive('/followups') ? 'active' : ''}>
              Follow-ups
              {upcomingFollowUps.length > 0 && (
                <span className="notification-badge">{upcomingFollowUps.length}</span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {showNotifications && upcomingFollowUps.length > 0 && (
        <div className="notification-banner">
          <div className="notification-content">
            <strong>⚠️ Follow-up Reminder:</strong> You have {upcomingFollowUps.length} upcoming follow-up(s) today!
            <button onClick={() => setShowNotifications(false)} className="close-btn">×</button>
          </div>
        </div>
      )}

      <main className="main-content">
        {children}
      </main>
    </div>
  )
}

export default Layout

