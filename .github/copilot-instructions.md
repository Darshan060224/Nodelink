# Copilot Instructions for AI Coding Agents

## Project Overview
This codebase is a real-time mobile chat application built with Node.js (backend) and React Native/Expo (frontend). It is organized into three main areas:
- `server/`: Node.js backend using Express and Socket.io for real-time communication.
- `mobile/`: React Native/Expo app for mobile clients, with Android/iOS support.
- `nodelink/`: Contains infra, scripts, and documentation for deployment and project management.

## Architecture & Data Flow
- **Backend (`server/`)**: Handles authentication, chat logic, database access, and real-time messaging via Socket.io. Key directories: `api/`, `auth/`, `db/`, `models/`, `websocket/`.
- **Frontend (`mobile/app/`)**: Implements screens, navigation, context providers, and UI components. Uses file-based routing and context for state management (see `context/`).
- **Communication**: Mobile app connects to backend via REST API and WebSocket (see `services/api.js` and `services/socket.js`).
- **Deployment**: Uses Docker Compose for local and production environments (`infra/`, `docker-compose.yml`).

## Developer Workflows
- **Install dependencies**:
  - Backend: `cd server && npm install`
  - Mobile: `cd mobile && npm install`
- **Start development servers**:
  - Backend: `npm start` (in `server/`)
  - Mobile: `npx expo start` (in `mobile/`)
- **Run tests**:
  - Backend: `npm test` (in `server/`)
  - Mobile: `npm test` (in `mobile/`)
- **Environment setup**:
  - Copy `.env.example` to `.env` in relevant folders.
- **Build Android app**:
  - Uses Gradle; see `mobile/android/gradle/wrapper/gradle-wrapper.properties` for version.

## Project-Specific Conventions
- **Context Providers**: State is managed via React Contexts (`context/`), e.g., `AuthContext.js`, `RealTimeContext.js`.
- **UI Components**: Shared UI in `components/ui/`.
- **Testing**: Tests are in `__tests__/` folders in both backend and mobile app.
- **TypeScript**: Used for some utility and component files; see `tsconfig.json`.
- **Error Handling**: Centralized in `utils/error-handler.ts` and `utils/errorHandler.js`.
- **Performance**: Optimizations in `utils/performance.tsx` and `components/optimized-list.tsx`.

## Integration Points & External Dependencies
- **Socket.io**: Real-time messaging between mobile and backend.
- **Expo**: Mobile app development and build tools.
- **Docker**: For local and production deployment.
- **Gradle**: Android build system.

## Key Files & Directories
- `server/src/index.js`: Backend entry point.
- `mobile/App.js`: Mobile app entry point.
- `mobile/app/screens/`: Main app screens.
- `mobile/app/services/`: API and WebSocket integration.
- `infra/`: Deployment scripts and configs.
- `README.md`: Additional setup and workflow details.

## Example Patterns
- **Adding a new screen**: Create a file in `mobile/app/screens/`, update navigation in `mobile/app/navigation/`.
- **Adding a new API route**: Add to `server/src/api/`, register in `server/src/index.js`.
- **Shared UI**: Place reusable components in `mobile/app/components/ui/`.

---
For more details, see the respective `README.md` files and documentation in `docs/`.
