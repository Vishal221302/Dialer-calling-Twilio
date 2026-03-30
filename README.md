# Twilio Calling Dashboard - Frontend
<img width="1892" height="910" alt="image" src="https://github.com/user-attachments/assets/74a73ab5-7acb-4a5e-8137-093c3fa50340" />

A modern, gradient-themed dialing and call management dashboard built with React and Vite. This interface connects to the accompanying Node.js/Express backend to authenticate users, manage Twilio WebRTC sessions, handle live calls, playback call recordings, and display analytics.

## Features
- **Gradient UI Theme**: Modern glassmorphism combined with vibrant gradients and dynamic dark-mode toggling.
- **Dialer Interface**: Integrated with `@twilio/voice-sdk`. Features a fully animated dial pad, active call controls (mute, hold, disconnect), and live call timers.
- **Call Management Data**: Dashboard displaying aggregate Twilio statistics, a rich table of historical call logs, and a built-in player for call recordings.
- **Authentication**: JWT-based login and protective routing using React Router.

## Tech Stack
- **React 18** (Vite)
- **Tailwind CSS** (for styling and modern utility classes)
- **Framer Motion** (for smooth animations and micro-interactions)
- **Lucide React** (for consistent iconography)
- **React Router DOM** (for SPA navigation)
- **Axios** (for API communication)
- **Twilio Voice SDK** (for browser-based WebRTC calling)

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file in the root of the project with the required variables, for example:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The local server will start on port 5173 by default. Ensure your Express API is running concurrently for full functionality.

4. **Build for Production**
   ```bash
   npm run build
   ```
   Output goes into the `/dist` directory.

## Project Structure
- `src/components/ui/`: Reusable primitive components (Button, Card, Inputs).
- `src/components/layout/`: App Shell components (Sidebar, Top Navigation).
- `src/components/dialer/`: Core dialer components including the interactive number pad and call session widget.
- `src/pages/`: Main route views (Dashboard, Login, Settings, Call Logs).
- `src/context/`: State management providers (Theme Context, Auth Context).
- `src/hooks/`: Custom React hooks summarizing SDK functionality and HTTP lifecycle logic.

*Developed as a premium SaaS product interface to unlock robust internal calling capabilities.*
#
