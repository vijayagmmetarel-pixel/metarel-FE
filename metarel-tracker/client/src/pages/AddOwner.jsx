import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ownersAPI } from '../api/api'
import './AddOwner.css'

const AddOwner = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    propertyType: 'rental',
    location: '',
    price: '',
    flatDetails: {
      bedrooms: '',
      bathrooms: '',
      area: '',
      floor: '',
    },
    availableFrom: '',
    description: '',
    status: 'Available',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name.startsWith('flatDetails.')) {
      const field = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        flatDetails: {
          ...prev.flatDetails,
          [field]: value ? (field === 'bedrooms' || field === 'bathrooms' || field === 'floor' ? parseInt(value) : parseFloat(value)) : null
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'price' ? (value ? parseFloat(value) : '') : value
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const dataToSend = {
        ...formData,
        price: formData.price || 0,
        flatDetails: {
          bedrooms: formData.flatDetails.bedrooms || null,
          bathrooms: formData.flatDetails.bathrooms || null,
          area: formData.flatDetails.area || null,
          floor: formData.flatDetails.floor || null,
        },
        availableFrom: formData.availableFrom || null,
      }
      await ownersAPI.create(dataToSend)
      navigate('/owners')
    } catch (error) {
      console.error('Error creating owner:', error)
      setError(error.response?.data?.message || 'Error creating owner. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-owner-page">
      <div className="page-header">
        <h1>Add New Owner</h1>
        <button onClick={() => navigate('/owners')} className="btn btn-secondary">
          ← Back to Owners
        </button>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="owner-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Owner Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter owner name"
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
              <label htmlFor="propertyType">Property Type *</label>
              <select
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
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

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price (₹) *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                placeholder="Enter price"
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Available">Available</option>
                <option value="Sold">Sold</option>
                <option value="Rented">Rented</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="form-section">
            <h3>Flat Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="flatDetails.bedrooms">Bedrooms</label>
                <input
                  type="number"
                  id="flatDetails.bedrooms"
                  name="flatDetails.bedrooms"
                  value={formData.flatDetails.bedrooms}
                  onChange={handleChange}
                  placeholder="Number of bedrooms"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="flatDetails.bathrooms">Bathrooms</label>
                <input
                  type="number"
                  id="flatDetails.bathrooms"
                  name="flatDetails.bathrooms"
                  value={formData.flatDetails.bathrooms}
                  onChange={handleChange}
                  placeholder="Number of bathrooms"
                  min="0"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="flatDetails.area">Area (sqft)</label>
                <input
                  type="number"
                  id="flatDetails.area"
                  name="flatDetails.area"
                  value={formData.flatDetails.area}
                  onChange={handleChange}
                  placeholder="Area in square feet"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="flatDetails.floor">Floor</label>
                <input
                  type="number"
                  id="flatDetails.floor"
                  name="flatDetails.floor"
                  value={formData.flatDetails.floor}
                  onChange={handleChange}
                  placeholder="Floor number"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="availableFrom">Available From</label>
            <input
              type="date"
              id="availableFrom"
              name="availableFrom"
              value={formData.availableFrom}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Property description, amenities, etc."
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/owners')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Owner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddOwner

