# NodeLink

A real-time mobile chat application built with Node.js and React Native/Expo.

## Project Structure

- `server/` - Node.js backend with Express and Socket.io
- `mobile/` - React Native/Expo mobile application
- `infra/` - Infrastructure configuration (Docker, Nginx)

## Getting Started

### Prerequisites

- Node.js
- Docker and Docker Compose
- Expo CLI

### Setup

1. Clone the repository
2. Set up the server:
   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

3. Set up the mobile app:
   ```bash
   cd mobile
   npm install
   ```

4. Start the development environment:
   ```bash
   cd infra
   docker-compose up -d
   ```

## Features

- Real-time chat with Socket.io
- User authentication with JWT
- Push notifications with Expo
- Nickname system for contacts
- Message status tracking (sent/delivered/read)

## License

MIT