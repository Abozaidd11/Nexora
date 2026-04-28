#!/bin/bash

# Enterprise E-commerce Backend - Quick Start Script

echo "🚀 Starting Enterprise E-commerce Backend Setup..."
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running!"
    echo "   Start MongoDB first with: mongod"
    echo ""
    exit 1
fi

echo "✅ MongoDB is running"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env created"
    echo "⚠️  IMPORTANT: Update JWT_SECRET in .env before production!"
    echo ""
fi

# Install dependencies if needed
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "✅ All checks passed!"
echo ""
echo "🚀 Starting development server..."
echo "   API will be available at: http://localhost:5000"
echo "   Health check: http://localhost:5000/api/health"
echo ""
echo "📖 Documentation:"
echo "   - README.md: Architecture and features"
echo "   - STAGE_5_IMPLEMENTATION.md: Implementation details"
echo "   - TESTING_GUIDE.md: API testing examples"
echo ""

npm run dev
