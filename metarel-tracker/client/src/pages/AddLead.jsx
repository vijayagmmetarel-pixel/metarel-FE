import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { leadsAPI } from '../api/api'
import './AddLead.css'

const AddLead = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    requirement: '',
    location: '',
    listingType: 'rental',
    budget: '',
    stage: 'Cold',
    notes: '',
    source: 'Manual Entry',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'budget' ? (value ? parseFloat(value) : '') : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const dataToSend = {
        ...formData,
        budget: formData.budget || null,
      }
      await leadsAPI.create(dataToSend)
      navigate('/leads')
    } catch (error) {
      console.error('Error creating lead:', error)
      setError(error.response?.data?.message || 'Error creating lead. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-lead-page">
      <div className="page-header">
        <h1>Add New Lead</h1>
        <button onClick={() => navigate('/leads')} className="btn btn-secondary">
          ← Back to Leads
        </button>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="lead-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter client name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number *</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="listingType">Listing Type *</label>
              <select
                id="listingType"
                name="listingType"
                value={formData.listingType}
                onChange={handleChange}
                required
              >
                <option value="rental">Rental</option>
                <option value="resale">Resale</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="Enter location"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="requirement">Requirement *</label>
            <textarea
              id="requirement"
              name="requirement"
              value={formData.requirement}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Describe the client's requirement (e.g., 2BHK, 3BHK, budget range, etc.)"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="budget">Budget (₹)</label>
              <input
                type="number"
                id="budget"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                placeholder="Enter budget"
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="stage">Stage</label>
              <select
                id="stage"
                name="stage"
                value={formData.stage}
                onChange={handleChange}
              >
                <option value="Cold">Cold</option>
                <option value="Hot">Hot</option>
                <option value="Near Closing">Near Closing</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="source">Source</label>
            <select
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
            >
              <option value="Manual Entry">Manual Entry</option>
              <option value="99Acres">99Acres</option>
              <option value="Housing.com">Housing.com</option>
              <option value="MagicBricks">MagicBricks</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Any additional notes..."
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/leads')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddLead

