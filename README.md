# Sweet Shop Management System

A full-stack application for managing a sweet shop, built with Node.js (TypeScript, Express, PostgreSQL) and React (TypeScript, Vite).

## Features

- 🔐 User Authentication (JWT)
- 📦 Sweet Inventory Management
- 🛍️ Purchase System
- 🔍 Search and Filter Functionality
- 👤 Admin Dashboard with comprehensive controls
- 📊 Stock Management and Analytics
- 📚 Interactive API Documentation
- 🎨 Modern, responsive UI with navigation

## Tech Stack

### Backend
- Node.js + TypeScript
- Express.js
- PostgreSQL
- JWT Authentication
- Jest for Testing

### Frontend
- React + TypeScript
- Vite
- React Router
- CSS Modules

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Environment Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/sweet-shop-management.git
   cd sweet-shop-management
   ```

2. Set up environment variables:
   Create a `.env` file in the backend directory:
   ```env
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=sweetshop
   DB_HOST=localhost
   DB_PORT=5432
   JWT_SECRET=your_jwt_secret
   ```

### Database Setup
1. Create PostgreSQL database:
   ```bash
   createdb sweetshop
   ```

2. Run migrations:
   ```bash
   cd backend
   psql -d sweetshop -f src/db/migrations/001_initial_schema.sql
   ```

### Installing Dependencies
1. Backend setup:
   ```bash
   cd backend
   npm install
   npm run build
   ```

2. Frontend setup:
   ```bash
   cd frontend
   npm install
   ```

### Running the Application
1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- API Documentation: http://localhost:4000/api-docs

## Pages Overview

### Dashboard (`/dashboard`)
- Main dashboard with sweet inventory overview
- Real-time statistics (total sweets, low stock items, total value, average price)
- Search and filter functionality
- Admin controls for adding/editing/deleting sweets
- Responsive card-based layout

### Admin Controls (`/admin`)
- Comprehensive admin panel with tabbed interface
- **Inventory Management**: Full CRUD operations for sweets
- **User Management**: View and manage user accounts
- **Analytics**: Category distribution and price analysis
- **Settings**: System configuration options
- Real-time statistics and low stock alerts

### API Documentation (`/api-docs`)
- Interactive API documentation with code examples
- cURL and JavaScript code generation
- Expandable endpoint details with parameters and responses
- Direct links to Swagger UI for testing
- Copy-to-clipboard functionality for code snippets

The API documentation provides a detailed, interactive interface to:
- Explore available endpoints
- Test API calls directly from the browser
- View request/response schemas
- Understand authentication requirements

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Screenshots

### Login Page
![Login Page](login.png)

### Create Account Page
![Create Account](createaccount.png)

### Dashboard
![Dashboard](dashboard.png)

### Admin Controls
![Admin Controls](admincontrols.png)

### API Documentation
![API Documentation](apidocs.png)

## My AI Usage

Throughout the development of this project, I utilized several AI tools to enhance the development process:

### GitHub Copilot
- Used for code completion and suggestions while writing complex TypeScript interfaces
- Helped generate test cases for the backend API
- Assisted with SQL query optimization

### ChatGPT
- Used to brainstorm API endpoint structure
- Helped debug complex state management issues
- Generated initial project scaffolding
- Provided code review suggestions

### Impact on Development Workflow
The use of AI tools significantly improved development efficiency by:
1. Reducing boilerplate code writing time
2. Providing quick solutions to common problems
3. Suggesting best practices and optimizations
4. Helping with debugging and error resolution

However, all AI suggestions were carefully reviewed and modified to ensure they met our specific requirements and maintained code quality standards.

## License

MIT License - see LICENSE.md

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
