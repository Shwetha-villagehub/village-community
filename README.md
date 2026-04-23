# Village Community Platform

This is a modern, full-stack Village Community Website built with React, Vite, Node.js, Express, and MongoDB.

## Features

1. **Village Market**: Browse and purchase local products (vegetables, fruits, dairy, handicrafts) dynamically. Includes category filtering and shopping cart capabilities.
2. **Admin Dashboard**: Secure panel to manage users, add/edit market products, manage categories, and review contact submissions. 
3. **Interactive Features**: Announcements, job boards, community funding projects, and local skill listings.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Framer Motion
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT Authentication, Multer

## Project Setup

### Prerequisites

- Node.js (v18+)
- MongoDB (Running locally or MongoDB Atlas URI)

### Installation

1. Install dependencies for the full-stack project:
   ```bash
   npm install
   ```

2. Configure environment variables.
   Create a `.env` file in the root directory:
   ```env
   # Database connection string
   MONGODB_URI=mongodb://localhost:27017/villagecommunity
   # JWT secret for authentication
   JWT_SECRET=supersecretjwtkey_replace_me
   ```

### Running Locally

This project uses `concurrently` to run both the frontend and backend servers together.

- To start developing:
  ```bash
  # Starts Vite frontend on port 5173
  # Starts Express server on port 5000
  npm start
  ```

- Or manually run them separately:
  ```bash
  # Start UI
  npm run dev
  
  # Start API
  npm run server
  ```

## Folder Structure

*(Note: Currently undergoing restructuring!)*
- `src/` - Frontend React application (components, pages, context)
- `server/` - Backend API (models, routes, controllers, middleware)
- `public/` - Static assets and media uploads

## License

All rights reserved.
