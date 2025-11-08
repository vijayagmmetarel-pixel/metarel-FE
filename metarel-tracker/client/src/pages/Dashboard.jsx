import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { leadsAPI, ownersAPI, matchesAPI, followUpsAPI } from '../api/api'
import './Dashboard.css'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalLeads: 0,
    hotLeads: 0,
    totalOwners: 0,
    availableOwners: 0,
    totalMatches: 0,
    upcomingFollowUps: 0,
  })
  const [recentLeads, setRecentLeads] = useState([])
  const [recentOwners, setRecentOwners] = useState([])
  const [upcomingFollowUps, setUpcomingFollowUps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      const [leadsRes, ownersRes, matchesRes, followUpsRes] = await Promise.all([
        leadsAPI.getAll(),
        ownersAPI.getAll(),
        matchesAPI.getAll(),
        followUpsAPI.getUpcoming(),
      ])

      const leads = leadsRes.data
      const owners = ownersRes.data
      const matches = matchesRes.data

      setStats({
        totalLeads: leads.length,
        hotLeads: leads.filter(l => l.stage === 'Hot').length,
        totalOwners: owners.length,
        availableOwners: owners.filter(o => o.status === 'Available').length,
        totalMatches: matches.reduce((sum, m) => sum + m.matchCount, 0),
        upcomingFollowUps: followUpsRes.data.length,
      })

      setRecentLeads(leads.slice(0, 5))
      setRecentOwners(owners.slice(0, 5))
      setUpcomingFollowUps(followUpsRes.data.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="quick-actions">
          <Link to="/leads/new" className="btn btn-primary">
            + Add Lead
          </Link>
          <Link to="/owners/new" className="btn btn-secondary">
            + Add Owner
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.totalLeads}</h3>
            <p>Total Leads</p>
          </div>
        </div>

        <div className="stat-card hot">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>{stats.hotLeads}</h3>
            <p>Hot Leads</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏠</div>
          <div className="stat-content">
            <h3>{stats.totalOwners}</h3>
            <p>Total Owners</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.availableOwners}</h3>
            <p>Available Properties</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔗</div>
          <div className="stat-content">
            <h3>{stats.totalMatches}</h3>
            <p>Total Matches</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.upcomingFollowUps}</h3>
            <p>Upcoming Follow-ups</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Leads</h2>
            <Link to="/leads" className="view-all">View All →</Link>
          </div>
          <div className="section-content">
            {recentLeads.length === 0 ? (
              <p className="empty-state">No leads yet. <Link to="/leads/new">Add your first lead</Link></p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Location</th>
                    <th>Type</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map(lead => (
                    <tr key={lead._id}>
                      <td>{lead.name}</td>
                      <td>{lead.phoneNumber}</td>
                      <td>{lead.location}</td>
                      <td><span className="badge">{lead.listingType}</span></td>
                      <td><span className={`badge stage-${lead.stage.toLowerCase().replace(' ', '-')}`}>{lead.stage}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Recent Owners</h2>
            <Link to="/owners" className="view-all">View All →</Link>
          </div>
          <div className="section-content">
            {recentOwners.length === 0 ? (
              <p className="empty-state">No owners yet. <Link to="/owners/new">Add your first owner</Link></p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOwners.map(owner => (
                    <tr key={owner._id}>
                      <td>{owner.name}</td>
                      <td>{owner.location}</td>
                      <td><span className="badge">{owner.propertyType}</span></td>
                      <td>₹{owner.price.toLocaleString()}</td>
                      <td><span className={`badge status-${owner.status.toLowerCase()}`}>{owner.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {upcomingFollowUps.length > 0 && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Upcoming Follow-ups</h2>
            <Link to="/followups" className="view-all">View All →</Link>
          </div>
          <div className="section-content">
            <div className="followup-list">
              {upcomingFollowUps.map(followUp => (
                <div key={followUp._id} className="followup-item">
                  <div className="followup-date">
                    {new Date(followUp.scheduledDate).toLocaleDateString()} at {new Date(followUp.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="followup-details">
                    <strong>{followUp.leadId?.name}</strong> - {followUp.leadId?.phoneNumber}
                  </div>
                  {followUp.notes && <div className="followup-notes">{followUp.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

