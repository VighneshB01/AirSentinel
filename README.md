# AirSentinel

A fullstack drone-based environmental monitoring web application that combines IoT sensors, blockchain technology, and geospatial intelligence to create an immutable, real-time monitoring platform for campus sustainability.

## Project Structure

```
airsentinel/
├── frontend/          # React frontend application
├── functions/         # Firebase Cloud Functions
└── README.md         # This file
```

## Getting Started

1. Navigate to the frontend directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Navigate to the functions directory and install dependencies:
   ```bash
   cd functions
   npm install
   ```

3. Copy environment variables and configure:
   ```bash
   cp frontend/.env.example frontend/.env
   ```

4. Start the development server:
   ```bash
   cd frontend
   npm run dev
   ```

## Technologies Used

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Backend**: Firebase Cloud Functions + Firestore
- **Mapping**: MapmyIndia Mappls SDK
- **Blockchain**: Polygon Mumbai Testnet
- **Deployment**: Firebase Hosting