#!/bin/bash
# Kill any process using port 4000, then start the backend
PORT=4000
PID=$(lsof -ti tcp:$PORT)
if [ -n "$PID" ]; then
  echo "Killing process on port $PORT (PID: $PID)"
  kill -9 $PID
fi
echo "Starting backend..."
npm start
