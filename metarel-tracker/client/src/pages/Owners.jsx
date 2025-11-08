import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ownersAPI } from '../api/api'
import './Owners.css'

const Owners = () => {
  const [owners, setOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    status: '',
    location: '',
    propertyType: '',
    search: '',
  })

  useEffect(() => {
    fetchOwners()
  }, [filters])

  const fetchOwners = async () => {
    try {
      setLoading(true)
      const response = await ownersAPI.getAll(filters)
      setOwners(response.data)
    } catch (error) {
      console.error('Error fetching owners:', error)
      alert('Error fetching owners. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this owner?')) return

    try {
      await ownersAPI.delete(id)
      fetchOwners()
    } catch (error) {
      console.error('Error deleting owner:', error)
      alert('Error deleting owner. Please try again.')
    }
  }

  const handleStatusChange = async (id, newStatus) => {
    try {
      await ownersAPI.update(id, { status: newStatus })
      fetchOwners()
    } catch (error) {
      console.error('Error updating owner status:', error)
      alert('Error updating owner status. Please try again.')
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="owners-page">
      <div className="page-header">
        <h1>Owners</h1>
        <Link to="/owners/new" className="btn btn-primary">
          + Add New Owner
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
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Sold">Sold</option>
          <option value="Rented">Rented</option>
          <option value="On Hold">On Hold</option>
        </select>
        <select
          value={filters.propertyType}
          onChange={(e) => handleFilterChange('propertyType', e.target.value)}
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
        <div className="loading">Loading owners...</div>
      ) : owners.length === 0 ? (
        <div className="empty-state">
          <p>No owners found. <Link to="/owners/new">Add your first owner</Link></p>
        </div>
      ) : (
        <div className="owners-table-container">
          <table className="owners-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Type</th>
                <th>Price</th>
                <th>Details</th>
                <th>Status</th>
                <th>Matches</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {owners.map(owner => (
                <tr key={owner._id}>
                  <td>{owner.name}</td>
                  <td>{owner.phoneNumber}</td>
                  <td>{owner.location}</td>
                  <td><span className="badge">{owner.propertyType}</span></td>
                  <td>₹{owner.price.toLocaleString()}</td>
                  <td>
                    {owner.flatDetails?.bedrooms && `${owner.flatDetails.bedrooms}BHK`}
                    {owner.flatDetails?.area && ` • ${owner.flatDetails.area} sqft`}
                    {!owner.flatDetails?.bedrooms && !owner.flatDetails?.area && '-'}
                  </td>
                  <td>
                    <select
                      value={owner.status}
                      onChange={(e) => handleStatusChange(owner._id, e.target.value)}
                      className={`status-select status-${owner.status.toLowerCase().replace(' ', '-')}`}
                    >
                      <option value="Available">Available</option>
                      <option value="Sold">Sold</option>
                      <option value="Rented">Rented</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </td>
                  <td>
                    <span className="match-count">{owner.matchedLeads?.length || 0} matches</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/matches?ownerId=${owner._id}`} className="btn-small btn-view">
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(owner._id)}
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

export default Owners

