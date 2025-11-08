import React, { useState, useEffect } from 'react'
import { followUpsAPI, leadsAPI } from '../api/api'
import { format } from 'date-fns'
import './FollowUps.css'

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, upcoming, completed
  const [showForm, setShowForm] = useState(false)
  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  const getCurrentTime = () => {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    return `${hours}:${minutes}`
  }

  const [formData, setFormData] = useState({
    leadId: '',
    scheduledDate: getTodayDate(),
    scheduledTime: getCurrentTime(),
    notes: '',
  })
  const [leads, setLeads] = useState([])

  useEffect(() => {
    fetchFollowUps()
    fetchLeads()
  }, [filter])

  const fetchFollowUps = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filter === 'upcoming') {
        params.upcoming = 'true'
        params.completed = 'false'
      } else if (filter === 'completed') {
        params.completed = 'true'
      }
      
      const response = await followUpsAPI.getAll(params)
      setFollowUps(response.data)
    } catch (error) {
      console.error('Error fetching follow-ups:', error)
      alert('Error fetching follow-ups. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const fetchLeads = async () => {
    try {
      const response = await leadsAPI.getAll()
      setLeads(response.data)
    } catch (error) {
      console.error('Error fetching leads:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const scheduledDate = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`)
      await followUpsAPI.create({
        leadId: formData.leadId,
        scheduledDate: scheduledDate.toISOString(),
        notes: formData.notes,
      })
      setShowForm(false)
      setFormData({
        leadId: '',
        scheduledDate: getTodayDate(),
        scheduledTime: getCurrentTime(),
        notes: '',
      })
      fetchFollowUps()
    } catch (error) {
      console.error('Error creating follow-up:', error)
      alert('Error creating follow-up. Please try again.')
    }
  }

  const handleComplete = async (id) => {
    try {
      await followUpsAPI.update(id, { completed: true })
      fetchFollowUps()
    } catch (error) {
      console.error('Error updating follow-up:', error)
      alert('Error updating follow-up. Please try again.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this follow-up?')) return

    try {
      await followUpsAPI.delete(id)
      fetchFollowUps()
    } catch (error) {
      console.error('Error deleting follow-up:', error)
      alert('Error deleting follow-up. Please try again.')
    }
  }

  const getUpcomingFollowUps = () => {
    const now = new Date()
    return followUps.filter(fu => {
      const scheduledDate = new Date(fu.scheduledDate)
      return scheduledDate >= now && !fu.completed
    }).sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate))
  }

  const upcomingFollowUps = getUpcomingFollowUps()

  return (
    <div className="followups-page">
      <div className="page-header">
        <div>
          <h1>Follow-ups</h1>
          <p className="page-subtitle">Manage client follow-up reminders</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          + Schedule Follow-up
        </button>
      </div>

      {showForm && (
        <div className="followup-form-container">
          <form onSubmit={handleSubmit} className="followup-form">
            <h3>Schedule New Follow-up</h3>
            <div className="form-group">
              <label htmlFor="leadId">Lead *</label>
              <select
                id="leadId"
                name="leadId"
                value={formData.leadId}
                onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                required
              >
                <option value="">Select a lead</option>
                {leads.map(lead => (
                  <option key={lead._id} value={lead._id}>
                    {lead.name} - {lead.phoneNumber}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="scheduledDate">Date *</label>
                <input
                  type="date"
                  id="scheduledDate"
                  name="scheduledDate"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="scheduledTime">Time *</label>
                <input
                  type="time"
                  id="scheduledTime"
                  name="scheduledTime"
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows="3"
                placeholder="Notes for this follow-up..."
              />
            </div>

            <div className="form-actions">
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-tabs">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          className={filter === 'upcoming' ? 'active' : ''}
          onClick={() => setFilter('upcoming')}
        >
          Upcoming ({upcomingFollowUps.length})
        </button>
        <button
          className={filter === 'completed' ? 'active' : ''}
          onClick={() => setFilter('completed')}
        >
          Completed
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading follow-ups...</div>
      ) : followUps.length === 0 ? (
        <div className="empty-state">
          <p>No follow-ups found. Schedule your first follow-up above.</p>
        </div>
      ) : (
        <div className="followups-list">
          {followUps.map(followUp => {
            const scheduledDate = new Date(followUp.scheduledDate)
            const isUpcoming = scheduledDate >= new Date() && !followUp.completed
            const isOverdue = scheduledDate < new Date() && !followUp.completed

            return (
              <div
                key={followUp._id}
                className={`followup-item ${followUp.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
              >
                <div className="followup-main">
                  <div className="followup-date-time">
                    <div className="date">
                      {format(scheduledDate, 'MMM dd, yyyy')}
                    </div>
                    <div className="time">
                      {format(scheduledDate, 'hh:mm a')}
                    </div>
                    {isOverdue && <span className="overdue-badge">Overdue</span>}
                    {followUp.completed && <span className="completed-badge">Completed</span>}
                  </div>

                  <div className="followup-details">
                    <h3>{followUp.leadId?.name || 'Unknown Lead'}</h3>
                    <p>📞 {followUp.leadId?.phoneNumber || 'N/A'}</p>
                    <p>📍 {followUp.leadId?.location || 'N/A'}</p>
                    {followUp.notes && (
                      <p className="notes">{followUp.notes}</p>
                    )}
                    {followUp.completedDate && (
                      <p className="completed-date">
                        Completed on: {format(new Date(followUp.completedDate), 'MMM dd, yyyy hh:mm a')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="followup-actions">
                  {!followUp.completed && (
                    <button
                      onClick={() => handleComplete(followUp._id)}
                      className="btn-small btn-complete"
                    >
                      Mark Complete
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(followUp._id)}
                    className="btn-small btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default FollowUps

