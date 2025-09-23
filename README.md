# Federal Regulations Analysis Dashboard

A comprehensive web application for analyzing Federal Regulations (eCFR) data with advanced metrics, visualization, and integrity verification.

## 🚀 Features

### Core Analysis Features

- **Word Count Analysis**: Detailed word count metrics per agency with interactive filtering and sorting
- **Historical Changes Tracking**: Monitor regulatory changes over time with impact assessment
- **Data Integrity Verification**: Checksum validation and data consistency monitoring
- **Custom Metrics**: Advanced regulatory burden scoring and deregulation opportunity assessment

### Technical Features

- **Real-time Data Sync**: Daily automatic synchronization with eCFR.gov
- **Interactive Dashboard**: Corporate-styled overview with key metrics and navigation
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Export Capabilities**: JSON export for all analysis results
- **Professional UI**: Corporate color scheme with consistent styling

## 🏗️ Architecture

### Frontend (Angular + Ionic)

- **Angular 20** with standalone components
- **Ionic 8** for mobile-first UI components
- **TypeScript** for type safety
- **SCSS** for advanced styling with corporate theme
- **Lazy Loading** for optimal performance

### Backend (Firebase)

- **Firebase Functions** for serverless data processing
- **Firestore** for NoSQL data storage
- **Firebase Hosting** for web app deployment
- **Cloud Scheduler** for automated data synchronization

### Data Sources

- **eCFR API** (ecfr.gov) for federal regulations data
- **Real-time Processing** with checksums for integrity
- **Historical Tracking** with change detection

## 🛠️ Setup & Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase CLI (`npm install -g firebase-tools`)
- Firebase project with enabled services (Firestore, Functions, Hosting)

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd doge-test

# Install main dependencies
npm install

# Install Firebase Functions dependencies
cd functions
npm install
cd ..
```

### 2. Firebase Configuration

```bash
# Login to Firebase
firebase login

# Initialize Firebase project (if not already done)
firebase init

# Set your Firebase project
firebase use <your-project-id>
```

### 3. Environment Configuration

Update `src/environments/environment.ts` with your Firebase configuration:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.firebasestorage.app",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id",
  },
  functionsUrl: "https://us-central1-your-project-id.cloudfunctions.net",
};
```

### 4. Build and Deploy

```bash
# Build the Angular application
npm run build

# Build Firebase Functions
cd functions
npm run build
cd ..

# Deploy to Firebase
firebase deploy
```

## 🚦 Development

### Local Development

```bash
# Start Angular development server
npm start
# App will be available at http://localhost:4200

# Start Firebase Functions emulator (separate terminal)
cd functions
npm run serve
```

### Available Commands

```bash
# Angular Commands
npm start          # Start development server
npm run build      # Build for production
npm run watch      # Build in watch mode
npm test           # Run tests
npm run lint       # Run linter

# Firebase Commands
firebase serve     # Serve locally
firebase deploy    # Deploy to production
firebase emulators:start  # Start all emulators
```

## 📊 Data Processing

### Automated Data Sync

- **Schedule**: Daily at 2:00 AM UTC
- **Source**: eCFR.gov API
- **Processing**: Word count analysis, checksum generation, change detection
- **Storage**: Firestore collections (`agency_metrics`, `ecfr_titles`, `historical_changes`)

### API Endpoints

The Firebase Functions provide the following API endpoints:

- `GET /api/agencies` - Get all agency metrics
- `GET /api/wordcount` - Get word count analysis
- `GET /api/checksums` - Get checksum verification data
- `GET /api/historical-changes` - Get historical changes
- `GET /api/regulatory-burden` - Get regulatory burden analysis
- `GET /api/titles` - Get eCFR titles data

## 🎨 UI Components

### Dashboard Components

- **Main Dashboard**: Overview with key metrics and navigation
- **Word Count Analysis**: Detailed analysis with filtering and charts
- **Checksum Verification**: Data integrity monitoring
- **Historical Changes**: Trend analysis (to be implemented)
- **Custom Metrics**: Advanced regulatory analysis (to be implemented)

### Styling

- **Corporate Theme**: Professional blue color palette
- **Responsive Grid**: Ionic grid system with breakpoints
- **Interactive Cards**: Hover effects and smooth transitions
- **Status Indicators**: Color-coded badges and progress bars

## 📁 Project Structure

```
src/
├── app/
│   ├── components/         # Angular components
│   │   ├── dashboard/      # Main dashboard
│   │   ├── word-count/     # Word count analysis
│   │   └── checksum/       # Data integrity verification
│   ├── models/             # TypeScript interfaces
│   ├── services/           # Angular services
│   └── app.routes.ts       # Application routing
├── environments/           # Environment configurations
├── global.scss            # Global styles with corporate theme
└── theme/                 # Ionic theme customizations

functions/
├── src/
│   └── index.ts           # Firebase Functions
├── package.json           # Functions dependencies
└── tsconfig.json          # TypeScript configuration

firebase.json              # Firebase configuration
angular.json              # Angular CLI configuration
```

## 🔧 Configuration

### Firebase Services

- **Firestore**: NoSQL database for storing analysis results
- **Functions**: Serverless functions for data processing
- **Hosting**: Static web hosting for the Angular app
- **Storage**: File storage for exports and assets

### Security Rules

- Firestore rules configured for read-only access
- Functions secured with CORS headers
- No authentication required (public dashboard)

## 📈 Performance

### Optimization Features

- **Lazy Loading**: Components loaded on demand
- **Change Detection**: OnPush strategy for better performance
- **Bundle Optimization**: Code splitting and tree shaking
- **Caching**: Firebase hosting with automatic caching

### Monitoring

- Build size monitoring with budget limits
- Performance tracking via Angular DevTools
- Firebase Functions monitoring in Console

## 🚀 Deployment

### Production Deployment

```bash
# Build for production
npm run build

# Deploy all services
firebase deploy

# Deploy specific services
firebase deploy --only hosting
firebase deploy --only functions
```

### Environment Variables

- Update production Firebase configuration
- Set appropriate CORS settings for your domain
- Configure Firebase project billing if needed

## 🔍 Analysis Metrics

### Word Count Analysis

- Total words per agency
- Average words per section
- Word count distribution and rankings
- Filtering by agency and word count ranges

### Custom Metrics (Implemented)

- **Regulatory Burden Score**: 0-100 scale based on total word count
- **Compliance Complexity Index**: Calculated from average words per section
- **Deregulation Opportunity Score**: Inverse relationship to regulatory burden

### Data Integrity

- SHA-256 checksums for all agency data
- Validation status monitoring
- Automated integrity checking
- Comprehensive validation reports

## 📝 API Documentation

### Data Models

```typescript
interface AgencyMetrics {
  name: string;
  totalWords: number;
  totalSections: number;
  titleCount: number;
  avgWordsPerSection: number;
  regulatoryBurdenScore: number;
  complianceComplexityIndex: number;
  deregulationOpportunityScore: number;
  lastUpdated: Timestamp;
  checksum: string;
}
```

## 🐛 Troubleshooting

### Common Issues

1. **Build Errors**: Check Angular and TypeScript versions
2. **Firebase Deployment**: Verify project configuration and permissions
3. **API Errors**: Check Firebase Functions logs in the Console
4. **Styling Issues**: Ensure SCSS compilation is working

### Debug Commands

```bash
# Check Firebase project status
firebase projects:list

# View Functions logs
firebase functions:log

# Test Functions locally
cd functions && npm run serve

# Check build output
npm run build -- --verbose
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with proper TypeScript typing
4. Follow the existing code style and corporate theme
5. Test thoroughly including mobile responsiveness
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎯 Future Enhancements

### Planned Features

- Historical changes visualization component
- Advanced filtering and search capabilities
- Email alerts for significant regulatory changes
- PDF report generation
- Advanced analytics and machine learning insights
- Multi-agency comparison tools
- Regulatory impact predictions

### Technical Improvements

- Progressive Web App (PWA) capabilities
- Enhanced caching strategies
- Real-time updates via WebSocket
- Advanced data visualization with Chart.js integration
- Accessibility improvements (WCAG compliance)

---

**Built with**: Angular 20, Ionic 8, Firebase, TypeScript, and SCSS

**For Support**: Check Firebase Console logs and Angular DevTools for debugging information.
