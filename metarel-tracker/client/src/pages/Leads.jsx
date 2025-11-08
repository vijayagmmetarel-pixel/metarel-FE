import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { leadsAPI } from '../api/api'
import './Leads.css'

const Leads = () => {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    stage: '',
    location: '',
    listingType: '',
    search: '',
  })

  useEffect(() => {
    fetchLeads()
  }, [filters])

  const fetchLeads = async () => {
    try {
      setLoading(true)
      const response = await leadsAPI.getAll(filters)
      setLeads(response.data)
    } catch (error) {
      console.error('Error fetching leads:', error)
      alert('Error fetching leads. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return

    try {
      await leadsAPI.delete(id)
      fetchLeads()
    } catch (error) {
      console.error('Error deleting lead:', error)
      alert('Error deleting lead. Please try again.')
    }
  }

  const handleStageChange = async (id, newStage) => {
    try {
      await leadsAPI.update(id, { stage: newStage })
      fetchLeads()
    } catch (error) {
      console.error('Error updating lead stage:', error)
      alert('Error updating lead stage. Please try again.')
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="leads-page">
      <div className="page-header">
        <h1>Leads</h1>
        <Link to="/leads/new" className="btn btn-primary">
          + Add New Lead
        </Link>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by name, phone, or location..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="filter-input"
        />
        <select
          value={filters.stage}
          onChange={(e) => handleFilterChange('stage', e.target.value)}
          className="filter-select"
        >
          <option value="">All Stages</option>
          <option value="Hot">Hot</option>
          <option value="Cold">Cold</option>
          <option value="Near Closing">Near Closing</option>
        </select>
        <select
          value={filters.listingType}
          onChange={(e) => handleFilterChange('listingType', e.target.value)}
          className="filter-select"
        >
          <option value="">All Types</option>
          <option value="rental">Rental</option>
          <option value="resale">Resale</option>
        </select>
        <input
          type="text"
          placeholder="Filter by location..."
          value={filters.location}
          onChange={(e) => handleFilterChange('location', e.target.value)}
          className="filter-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading leads...</div>
      ) : leads.length === 0 ? (
        <div className="empty-state">
          <p>No leads found. <Link to="/leads/new">Add your first lead</Link></p>
        </div>
      ) : (
        <div className="leads-table-container">
          <table className="leads-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Requirement</th>
                <th>Location</th>
                <th>Type</th>
                <th>Budget</th>
                <th>Stage</th>
                <th>Matches</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map(lead => (
                <tr key={lead._id}>
                  <td>{lead.name}</td>
                  <td>{lead.phoneNumber}</td>
                  <td>{lead.requirement}</td>
                  <td>{lead.location}</td>
                  <td><span className="badge">{lead.listingType}</span></td>
                  <td>{lead.budget ? `₹${lead.budget.toLocaleString()}` : '-'}</td>
                  <td>
                    <select
                      value={lead.stage}
                      onChange={(e) => handleStageChange(lead._id, e.target.value)}
                      className={`stage-select stage-${lead.stage.toLowerCase().replace(' ', '-')}`}
                    >
                      <option value="Cold">Cold</option>
                      <option value="Hot">Hot</option>
                      <option value="Near Closing">Near Closing</option>
                    </select>
                  </td>
                  <td>
                    <span className="match-count">{lead.matchedOwners?.length || 0} matches</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/matches?leadId=${lead._id}`} className="btn-small btn-view">
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(lead._id)}
                        className="btn-small btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Leads

