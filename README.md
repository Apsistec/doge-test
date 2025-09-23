# Federal Regulations Analysis Dashboard

A comprehensive cross-platform web application for analyzing Federal Regulations (eCFR) data with advanced metrics, visualization, and integrity verification. **Built with Ionic Framework for seamless viewing on any device** - desktop computers, tablets, and smartphones with native-like performance and responsive design. **Follows US Web Design System (USWDS) standards** for government application compliance.

## 🌐 Live Application

**👉 [View Live App](https://doge-coding-test.web.app)**

Visit the live application at: **https://doge-coding-test.web.app**

> **📱 Access from any device!** Built with Ionic Framework for cross-platform compatibility - works perfectly on desktop, tablet, and mobile browsers. The app is deployed on Firebase Hosting and updates automatically with the latest federal regulations data.

[![Firebase Deploy](https://img.shields.io/badge/Firebase-Deployed-orange?logo=firebase&logoColor=white)](https://doge-coding-test.web.app)
[![Angular](https://img.shields.io/badge/Angular-20-red?logo=angular&logoColor=white)](https://angular.io)
[![Ionic](https://img.shields.io/badge/Ionic-8-blue?logo=ionic&logoColor=white)](https://ionicframework.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![USWDS](https://img.shields.io/badge/USWDS-Compliant-0f2947?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBmaWxsPSJ3aGl0ZSIgZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJ6Ii8+PC9zdmc+&logoColor=white)](https://designsystem.digital.gov/)

## 🚀 Features

### Core Analysis Features

- **Word Count Analysis**: Detailed word count metrics per agency with interactive filtering and sorting
- **Historical Changes Tracking**: Monitor regulatory changes over time with impact assessment (currently uses mock data for demonstration)
- **Data Integrity Verification**: Checksum validation and data consistency monitoring
- **Custom Metrics**: Advanced regulatory burden scoring and deregulation opportunity assessment

### Technical Features

- **Cross-Platform Compatibility**: Built with Ionic 8 - runs seamlessly on any device (desktop, tablet, mobile)
- **Real-time Data Sync**: Daily automatic synchronization with eCFR.gov
- **Interactive Dashboard**: Corporate-styled overview with key metrics and navigation
- **Responsive Design**: Native-like performance with adaptive layouts for all screen sizes
- **Export Capabilities**: JSON export for all analysis results
- **Government-Compliant UI**: US Web Design System (USWDS) styling with federal color palette and accessibility standards

## 🏗️ Architecture

### Frontend (Angular + Ionic)

- **Angular 20** with standalone components
- **Ionic 8** for mobile-first UI components
- **TypeScript** for type safety
- **SCSS** for advanced styling with US Web Design System (USWDS) theme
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
- `POST /api/sync` - Trigger manual data synchronization

## 🎨 UI Components

### Dashboard Components

- **Main Dashboard**: Overview with key metrics and navigation
- **Word Count Analysis**: Detailed analysis with filtering and charts
- **Checksum Verification**: Data integrity monitoring
- **Historical Changes**: Trend analysis with mock data for demonstration
- **Custom Metrics**: Advanced regulatory burden and compliance analysis

### Styling

- **US Government Standards**: Follows US Web Design System (USWDS) guidelines
- **Federal Color Palette**: Government-approved colors for accessibility and compliance
- **USWDS Typography**: System fonts and type scales per federal standards
- **Responsive Grid**: Ionic grid system with USWDS breakpoints
- **Interactive Cards**: Hover effects with government-compliant transitions
- **Status Indicators**: WCAG-compliant color-coded badges and progress bars
- **Accessibility**: Section 508 and WCAG 2.1 AA compliance

## 📁 Project Structure

```
src/
├── app/
│   ├── components/         # Angular components
│   │   ├── dashboard/      # Main dashboard
│   │   ├── word-count/     # Word count analysis
│   │   ├── checksum/       # Data integrity verification
│   │   ├── custom-metrics/ # Regulatory burden analysis
│   │   └── historical-changes/ # Historical changes tracking
│   ├── models/             # TypeScript interfaces
│   ├── services/           # Angular services
│   └── app.routes.ts       # Application routing
├── environments/           # Environment configurations
├── global.scss            # Global styles with USWDS theme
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
4. Follow the existing code style and US Web Design System (USWDS) theme
5. Ensure accessibility compliance (Section 508, WCAG 2.1 AA)
6. Test thoroughly including mobile responsiveness
7. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📋 Project Information

- **Project Name**: Federal Regulations Analysis Dashboard
- **Version**: 0.0.1
- **Repository**: [doge-test](https://github.com/Apsistec/doge-test)
- **Live Application**: [https://doge-coding-test.web.app](https://doge-coding-test.web.app)
- **Firebase Project**: `doge-coding-test`
- **Framework**: Angular 20 + Ionic 8
- **Backend**: Firebase (Functions, Firestore, Hosting)

## 👥 Team & Contact

- **Organization**: Apsistec
- **Developer**: Douglas White <https://douglaswhite.app>
- **Project Type**: Federal Regulations Analysis Platform
- **Last Updated**: September 2025
- **Status**: Production Ready

## 📊 Project Stats

- **Frontend Framework**: Angular 20 with Ionic 8
- **Build Tool**: Angular CLI 20
- **Package Manager**: npm
- **Code Quality**: ESLint + TypeScript 5.9 strict mode
- **Deployment**: Firebase Hosting with automated CI/CD
- **Performance**: Optimized bundles with lazy loading

---

**Built with**: Angular 20, Ionic 8, Firebase, TypeScript, SCSS, and US Web Design System (USWDS)

**For Support**: Check Firebase Console logs and Angular DevTools for debugging information.
