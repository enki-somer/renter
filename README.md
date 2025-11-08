# 🏢 نظام إدارة الإيجارات - Renting Management System

[![CI/CD Pipeline](https://github.com/enki-somer/renter/actions/workflows/ci.yml/badge.svg)](https://github.com/enki-somer/renter/actions/workflows/ci.yml)
[![Phase 1](https://img.shields.io/badge/Phase%201-✅%20Completed-green)](docs/project-tracker.json)
[![Next.js](https://img.shields.io/badge/Next.js-15.5.4-blue)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue)](https://postgresql.org/)

A comprehensive Arabic-first rental property management system built with cutting-edge technology and modern UX principles.

## 🚀 Features

### ✅ Phase 1 - Desktop Building/Unit Creator (COMPLETED)
- **🏢 Building Management** - Complete CRUD operations for buildings
- **🏗️ Visual Floor Editor** - Interactive drag-and-drop unit positioning
- **👥 Integrated Renter Management** - Seamless renter and lease management within building interface
- **📊 Real-time Dashboard** - Live occupancy rates, revenue tracking, and statistics
- **🔍 Smart Search & Filter** - Find units by status, renter, or any criteria
- **💰 Lease Management** - Complete lease lifecycle from creation to termination
- **📱 Responsive Design** - Perfect on desktop, tablet, and mobile
- **🌐 Arabic RTL Support** - Full Arabic language support with RTL layout

### 🚧 Upcoming Phases
- **Phase 2**: Rent Tracking Core (Payment management, receipts, carryover system)
- **Phase 3**: Mobile/Tablet Collector App (Field rent collection, offline sync)
- **Phase 4**: Notifications & Smart Logic (WhatsApp integration, status indicators)
- **Phase 5**: Analytics & Bonus Features (KPI dashboards, expense tracking, reports)

## 🛠️ Tech Stack

### Frontend
- **Next.js 15.5.4** - React framework with App Router
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling
- **React Query** - Server state management
- **Lucide Icons** - Beautiful icons
- **PWA Ready** - Progressive Web App capabilities

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe backend
- **PostgreSQL** - Robust database
- **Validation** - Express-validator middleware
- **Security** - Helmet, CORS, rate limiting

### DevOps
- **GitHub Actions** - CI/CD pipeline
- **Docker Ready** - Containerization support
- **Automated Testing** - API and integration tests
- **Code Quality** - ESLint, Prettier

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/enki-somer/renter.git
   cd renter
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup database**
   ```bash
   # Create PostgreSQL database
   createdb renting_management_db
   
   # Setup environment variables
   cp apps/backend/env.example apps/backend/.env
   # Edit .env with your database credentials
   ```

4. **Initialize database**
   ```bash
   cd apps/backend
   npm run init-db
   ```

5. **Start development servers**
   ```bash
   # From project root
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

## 📖 Usage Guide

### Building Management
1. **Create Buildings** - Add new properties with details
2. **Add Floors** - Define floor structure
3. **Design Units** - Use visual editor or overview mode
4. **Manage Renters** - Integrated renter management within building view

### Renter & Lease Management
1. **View Building Overview** - See all units with occupancy status
2. **Add New Renter** - Click "إضافة مستأجر جديد" on any vacant unit
3. **Create Lease** - Automatic lease creation after adding renter
4. **Monitor Revenue** - Real-time revenue calculation and statistics

## 🚀 Production Deployment

### Database Migration for Production (Hetzner/Coolify)

For production deployment with a fresh database, follow these steps:

1. **Export development data** (from your development environment):
   ```bash
   cd apps/backend
   npm run export-data
   ```
   This creates `apps/backend/src/models/exported-data.sql` with all your development data.

2. **Append exported data to migration file**:
   ```bash
   # On Linux/Mac
   cat apps/backend/src/models/exported-data.sql >> apps/backend/src/models/migration.sql
   
   # On Windows PowerShell
   Get-Content apps/backend/src/models/exported-data.sql | Add-Content apps/backend/src/models/migration.sql
   ```

3. **Deploy migration file** to your production server (Hetzner/Coolify)

4. **Run migration on production database**:
   ```bash
   # Set production database environment variables in .env
   # Then run:
   cd apps/backend
   npm run migrate-production
   ```

   Or execute the SQL file directly:
   ```bash
   psql -h YOUR_HOST -U YOUR_USER -d YOUR_DATABASE -f apps/backend/src/models/migration.sql
   ```

**Note**: The `migration.sql` file contains:
- Complete database schema (tables, indexes, functions, triggers, constraints)
- All migrations consolidated in correct order
- Ready for fresh database deployment

## 🧪 Testing

```bash
# Test database connection
cd apps/backend && npm run test-db

# Test API endpoints
npm run test-api

# Test renter API specifically
npm run test-renter-api

# Run comprehensive tests
npm run test
```

## 📊 Project Tracking

The project uses a comprehensive tracking system located in [`docs/project-tracker.json`](docs/project-tracker.json). 

**Current Status:**
- ✅ **Phase 0**: Project Setup (100% Complete)
- ✅ **Phase 1**: Desktop Building/Unit Creator (100% Complete)
- 🚧 **Phase 2**: Rent Tracking Core (Next)

## 🏗️ Architecture

```
renter/
├── apps/
│   ├── frontend/          # Next.js application
│   │   ├── src/app/       # App Router pages
│   │   ├── src/components/# Reusable components
│   │   └── src/lib/       # API client and utilities
│   └── backend/           # Express.js API
│       ├── src/controllers/# Route controllers
│       ├── src/services/  # Business logic
│       ├── src/models/    # Database schema
│       └── src/scripts/   # Utility scripts
├── docs/                  # Documentation
├── .github/workflows/     # CI/CD pipelines
└── packages/              # Shared packages (future)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Roadmap

Track our progress in the [Project Tracker](docs/project-tracker.json):

- [x] **Phase 1**: Complete building and renter management system
- [ ] **Phase 2**: Payment tracking and receipt generation
- [ ] **Phase 3**: Mobile collector application
- [ ] **Phase 4**: Notifications and smart features
- [ ] **Phase 5**: Advanced analytics and reporting

## 📞 Support

For support, email [support@example.com](mailto:support@example.com) or join our [Discord community](https://discord.gg/example).

---

<div align="center">
  <strong>Built with ❤️ for Arabic property management</strong>
</div>