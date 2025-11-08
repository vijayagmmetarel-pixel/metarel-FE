import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { matchesAPI, leadsAPI, ownersAPI } from '../api/api'
import './Matches.css'

const Matches = () => {
  const [searchParams] = useSearchParams()
  const leadId = searchParams.get('leadId')
  const ownerId = searchParams.get('ownerId')
  
  const [matches, setMatches] = useState([])
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMatches()
  }, [leadId, ownerId])

  const fetchMatches = async () => {
    try {
      setLoading(true)
      let response
      
      if (leadId) {
        response = await matchesAPI.getByLead(leadId)
        setMatches([response.data])
      } else if (ownerId) {
        response = await matchesAPI.getByOwner(ownerId)
        setMatches([response.data])
      } else {
        response = await matchesAPI.getAll()
        setMatches(response.data)
      }
    } catch (error) {
      console.error('Error fetching matches:', error)
      alert('Error fetching matches. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading matches...</div>
  }

  return (
    <div className="matches-page">
      <div className="page-header">
        <h1>Matches</h1>
        <p className="page-subtitle">View matched leads and owners</p>
      </div>

      {matches.length === 0 ? (
        <div className="empty-state">
          <p>No matches found. Create leads and owners to see matches.</p>
        </div>
      ) : (
        <div className="matches-container">
          {matches.map((match, index) => (
            <div key={index} className="match-card">
              <div className="match-header">
                <div className="lead-info">
                  <h2>Lead: {match.lead?.name}</h2>
                  <div className="info-details">
                    <span>📞 {match.lead?.phoneNumber}</span>
                    <span>📍 {match.lead?.location}</span>
                    <span className={`badge stage-${match.lead?.stage.toLowerCase().replace(' ', '-')}`}>
                      {match.lead?.stage}
                    </span>
                  </div>
                  <p className="requirement">{match.lead?.requirement}</p>
                  {match.lead?.budget && (
                    <p className="budget">Budget: ₹{match.lead.budget.toLocaleString()}</p>
                  )}
                </div>
                <div className="match-count-badge">
                  {match.matchCount} {match.matchCount === 1 ? 'Match' : 'Matches'}
                </div>
              </div>

              {match.matchedOwners && match.matchedOwners.length > 0 ? (
                <div className="matched-owners">
                  <h3>Matched Owners:</h3>
                  <div className="owners-grid">
                    {match.matchedOwners.map(owner => (
                      <div key={owner._id} className="owner-card">
                        <div className="owner-header">
                          <h4>{owner.name}</h4>
                          <span className={`badge status-${owner.status.toLowerCase()}`}>
                            {owner.status}
                          </span>
                        </div>
                        <div className="owner-details">
                          <p>📞 {owner.phoneNumber}</p>
                          <p>📍 {owner.location}</p>
                          <p>💰 ₹{owner.price.toLocaleString()}</p>
                          {owner.flatDetails?.bedrooms && (
                            <p>🏠 {owner.flatDetails.bedrooms}BHK
                              {owner.flatDetails.area && ` • ${owner.flatDetails.area} sqft`}
                            </p>
                          )}
                          {owner.description && (
                            <p className="description">{owner.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="no-matches">
                  <p>No matching owners found for this lead.</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Matches

