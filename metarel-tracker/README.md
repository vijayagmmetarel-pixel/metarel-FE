# Metarel Lead Management System

A comprehensive web application for managing real estate leads, owners, and property matches for Metarel - a flat rental and resale company in Kerala.

## Features

- **Lead Management**: Add, view, edit, and delete client leads with detailed information
- **Owner Management**: Manage property owner information and listings
- **Automatic Matching**: Intelligent matching system that automatically matches leads with suitable properties based on location, type, and budget
- **Lead Stages**: Track leads as Hot, Cold, or Near Closing
- **Follow-up Reminders**: Schedule and manage follow-up reminders with notifications
- **Dashboard**: Comprehensive dashboard with statistics and recent activity
- **Search & Filter**: Quick search and filter functionality for leads and owners
- **Modern UI**: Beautiful, responsive user interface

## Tech Stack

- **Frontend**: React 18 with Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Styling**: CSS3 with modern design principles

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd metarel-tracker
   ```

2. **Install root dependencies:**
   ```bash
   npm install
   ```

3. **Install server dependencies:**
   ```bash
   cd server
   npm install
   ```

4. **Install client dependencies:**
   ```bash
   cd ../client
   npm install
   ```

5. **Set up environment variables:**
   - Create a `.env` file in the `server` directory:
     ```env
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/metarel
     ```
   - For MongoDB Atlas, use your connection string:
     ```env
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/metarel
     ```

## Running the Application

### Development Mode (Recommended)

From the root directory, run:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000) concurrently.

### Run Separately

**Backend only:**
```bash
cd server
npm run dev
```

**Frontend only:**
```bash
cd client
npm run dev
```

## Accessing the Application

Once running, open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## Project Structure

```
metarel-tracker/
├── server/
│   ├── models/          # MongoDB models (Lead, Owner, FollowUp)
│   ├── routes/          # API routes
│   ├── index.js         # Server entry point
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/         # API client functions
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # Entry point
│   └── package.json
└── package.json         # Root package.json
```

## API Endpoints

### Leads
- `GET /api/leads` - Get all leads (with optional filters)
- `GET /api/leads/:id` - Get a specific lead
- `POST /api/leads` - Create a new lead
- `PUT /api/leads/:id` - Update a lead
- `DELETE /api/leads/:id` - Delete a lead
- `POST /api/leads/:id/match` - Manually trigger matching

### Owners
- `GET /api/owners` - Get all owners (with optional filters)
- `GET /api/owners/:id` - Get a specific owner
- `POST /api/owners` - Create a new owner
- `PUT /api/owners/:id` - Update an owner
- `DELETE /api/owners/:id` - Delete an owner
- `POST /api/owners/:id/match` - Manually trigger matching

### Matches
- `GET /api/matches` - Get all matches
- `GET /api/matches/lead/:leadId` - Get matches for a specific lead
- `GET /api/matches/owner/:ownerId` - Get matches for a specific owner

### Follow-ups
- `GET /api/followups` - Get all follow-ups
- `GET /api/followups/upcoming` - Get upcoming follow-ups
- `POST /api/followups` - Create a follow-up
- `PUT /api/followups/:id` - Update a follow-up
- `DELETE /api/followups/:id` - Delete a follow-up

## Features in Detail

### Lead Input Form
- Name, Phone Number, Requirement, Location
- Listing Type (Rental/Resale)
- Budget (optional)
- Stage (Hot/Cold/Near Closing)
- Source (Manual Entry, 99Acres, Housing.com, MagicBricks)
- Notes

### Owner Data Input
- Owner Name, Phone Number
- Property Type (Rental/Resale)
- Location, Price
- Flat Details (Bedrooms, Bathrooms, Area, Floor)
- Available From date
- Status (Available/Sold/Rented/On Hold)
- Description

### Matching System
- Automatically matches leads with owners based on:
  - Listing type (rental/resale)
  - Location (case-insensitive partial matching)
  - Budget (within 20% range if specified)
- Matches are updated automatically when leads or owners are created/updated

### Follow-up Reminders
- Schedule follow-ups with date and time
- View upcoming follow-ups on dashboard
- Notification banner for upcoming follow-ups
- Mark follow-ups as completed
- Filter by All/Upcoming/Completed

## Production Deployment

### Build for Production

**Build the frontend:**
```bash
cd client
npm run build
```

**Start the backend in production:**
```bash
cd server
npm start
```

### Environment Setup for Production

1. Set `NODE_ENV=production`
2. Use a production MongoDB instance (MongoDB Atlas recommended)
3. Configure proper CORS settings
4. Set up environment variables securely
5. Use a process manager like PM2 for Node.js

## Future Enhancements

- WhatsApp API integration for automated reminders
- Email notifications for follow-ups
- Bulk import from Excel/CSV
- Advanced reporting and analytics
- User authentication and role-based access
- Export data to Excel/PDF
- Integration with 99Acres, Housing.com, and MagicBricks APIs

## Support

For issues or questions, please contact the development team.

## License

Proprietary - Metarel © 2024

