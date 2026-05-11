#!/bin/bash
# Move to the project directory
cd /home/maethas/code/2026/study-tracker

# Check if node_modules exists, if not install dependencies
if [ ! -d "node_modules" ]; then
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    cd frontend && npm install && cd ..
fi

# Run the app and open the browser
# We'll use a small trick to wait for Vite to start before opening browser
(sleep 5 && xdg-open http://localhost:5173) &
npm run dev
