#!/bin/bash

# Kill any existing processes on ports 8000 and 3000/dynamic just in case (optional, safe to remove if not needed)
# lsof -ti:8000 | xargs kill -9 2>/dev/null

# ./run.sh 를 터미널에서 실행하면 서버 켜짐.

echo "Starting FlexData App..."

# Start Backend in background
echo "Starting Backend Server..."
python3 -m uvicorn backend.main:app --reload --port 8000 &
BACKEND_PID=$!

# Wait for backend to be ready (naive wait)
sleep 2

# Start Frontend in background
echo "Starting Frontend Server..."
cd frontend
npx serve -s build &
FRONTEND_PID=$!

echo "App is running!"
echo "Backend: http://localhost:8000"
echo "Frontend: Check the output above for the URL (likely http://localhost:3000)"
echo "Press CTRL+C to stop both servers."

# Handle shutdown
trap "kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT

# Keep script running
wait
