#!/bin/bash

echo "Setting up Spotify Cleaner..."

# Check if node and npm are installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "Creating .env.local from example..."
    cp .env.local.example .env.local
    echo "Please edit .env.local with your Spotify API credentials"
fi

echo "Setup complete! Next steps:"
echo "1. Edit .env.local with your Spotify Client ID and Secret"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Open http://localhost:3000 in your browser"

