# CropGuard 🌾

Satellite-powered crop stress detection system for smallholder maize farmers in Africa.

![CropGuard](https://img.shields.io/badge/CropGuard-1.0.0-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18+-blue)

## 🚀 Overview

CropGuard uses satellite imagery from Sentinel-2, vegetation indices (NDVI, NDII, NDBI), and AI-powered recommendations to help farmers detect crop stress early and prevent yield loss.

### Key Features

- 🛰️ **Satellite Analysis**: Real-time NDVI, NDII, NDBI calculations
- 🗺️ **Interactive Maps**: Farm boundary mapping with Leaflet
- 🤖 **AI Recommendations**: Claude-powered farming advice
- 📊 **Historical Tracking**: 12-week vegetation trend analysis
- 📱 **Mobile-First**: Responsive design for field use
- 🔒 **Secure Auth**: Supabase authentication

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (Supabase)    │
│                 │    │                 │    │                 │
│ • Auth UI       │    │ • REST API      │    │ • Farms         │
│ • Map Interface │    │ • Job Queue     │    │ • Analyses      │
│ • Dashboard     │    │ • AI Service    │    │ • Users         │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │                        │
                              ▼                        ▼
                   ┌─────────────────┐    ┌─────────────────┐
                   │  Sentinel Hub   │    │   Claude AI     │
                   │                 │    │                 │
                   │ • Satellite     │    │ • Recommendations│
                   │ • Imagery       │    │ • Analysis      │
                   └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Leaflet** for mapping
- **Recharts** for data visualization

### Backend
- **Node.js 18** with Express
- **TypeScript** for type safety
- **Bull** for job queuing (Redis)
- **Winston** for logging

### External APIs
- **Sentinel Hub** for satellite imagery
- **NOAA POWER** for weather data
- **CHIRPS** for rainfall data
- **Anthropic Claude** for AI recommendations

### Infrastructure
- **Supabase** for database & auth
- **Vercel** for frontend deployment
- **Railway** for backend deployment

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Sentinel Hub account
- Anthropic API key

### 1. Clone & Install

```bash
git clone https://github.com/BOSSY254-LEVI/CROP-GUARD.git
cd cropguard

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

Create `.env` files:

**Backend (.env)**
```bash
NODE_ENV=development
PORT=3001

# Supabase
SUPABASE_URL= https://frseybtpjjedbpixtnvj.supabase.co

SUPABASE_ANON_KEY= eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyc2V5YnRwamplZGJwaXh0bnZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODI0ODYsImV4cCI6MjA3NTg1ODQ4Nn0.pULP4Imz62-dJy0G31EIAlOFOUdl4KeR2TdAIEZDGzY

SUPABASE_SERVICE_ROLE_KEY= eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyc2V5YnRwamplZGJwaXh0bnZqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MDI4MjQ4NiwiZXhwIjoyMDc1ODU4NDg2fQ.xKfb4aDokhHfOBIB705CXpBqhKaG2Eu3rPyCkA5zB7g

SENTINEL_HUB_CLIENT_ID=
SENTINEL_HUB_CLIENT_SECRET=

ANTHROPIC_API_KEY= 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

REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env.local)**
```bash
VITE_SUPABASE_URL= https://frseybtpjjedbpixtnvj.supabase.co

VITE_SUPABASE_ANON_KEY= eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyc2V5YnRwamplZGJwaXh0bnZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODI0ODYsImV4cCI6MjA3NTg1ODQ4Nn0.pULP4Imz62-dJy0G31EIAlOFOUdl4KeR2TdAIEZDGzYyour_supabase_anon_key

VITE_API_URL=http://localhost:3001
```

### 3. Database Setup

1. Create Supabase project
2. Run SQL from `database/schema.sql`
3. Enable Row Level Security

### 4. Start Development

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Visit `http://localhost:3000`

## 📊 API Documentation

### Authentication
```
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Farms
```
POST /api/farms          # Create farm
GET  /api/farms          # List farms
GET  /api/farms/:id      # Get farm
PUT  /api/farms/:id      # Update farm
DELETE /api/farms/:id    # Delete farm
```

### Analysis
```
POST /api/analysis                    # Start analysis
GET  /api/analysis/:id               # Get analysis
GET  /api/farms/:id/analyses         # List farm analyses
GET  /api/farms/:id/latest-analysis  # Get latest analysis
```

## 🔧 Development

### Project Structure

```
cropguard/
├── backend/
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── jobs/           # Background jobs
│   ├── middleware/     # Express middleware
│   └── utils/          # Utilities
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API clients
│   │   └── contexts/    # React contexts
│   └── public/
├── database/           # SQL schemas
└── docs/              # Documentation
```

### Available Scripts

```bash
# Backend
npm run dev      # Development server
npm run build    # Build for production
npm run start    # Production server
npm run test     # Run tests

# Frontend
npm run dev      # Development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🚀 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy

1. **Backend**: Connect to Railway
2. **Frontend**: Connect to Vercel
3. **Database**: Supabase handles scaling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 👥 Team Members

### Core Development Team

- **Ahmed Nuraini Panti** - Project Lead & Backend Developer  
  📧 apantinuraini8@gmail.com

- **Fatima Amir Muazu** - Frontend Developer & UI/UX Designer  
  📧 amir.m1700769@st.futminna.edu.ng

- **Metrine Wairimu** - Data Scientist & AI Integration Specialist  
  📧 wairimu.metrine@gmail.com

- **Livingstone Oduor Otieno** - DevOps Engineer & Infrastructure Specialist  
  📧 livingstoneoduory@gmail.com

### Project Contributors

We welcome contributions from the open-source community! See our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

MIT License - see [LICENSE](LICENSE) file.

## 🙏 Acknowledgments

- Sentinel Hub for satellite imagery
- Anthropic for Claude AI
- Supabase for backend-as-a-service
- Open source community

## 📞 Support

- 📧 Email: support@cropguard.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/cropguard/issues)
- 📖 Docs: [Documentation](https://docs.cropguard.com)

---

**Built with ❤️ for African farmers**
