# Food Ordering Microservices App

This is a fully decoupled digital food ordering platform built with a modern, beautifully designed **React/Vite** frontend and **Node.js/Express** microservices with **MongoDB**.

## Features
- **Frontend**: Visually stunning Glassmorphism UI, Responsive menu, Cart management.
- **Role-based Auth**: `Customer` logging in to order from table vs `Owner` checking order statuses.
- **Architectural Resilience**:
  - `API Gateway` proxies requests to the appropriate service (Port 5000).
  - `User Service` manages table logins and owners (Port 5001).
  - `Recipe Service` handles menu items natively mapped with DB (Port 5002).
  - `Order Service` allows placing order and viewing active tabs (Port 5003).
  - `Notification Service` simple endpoint acting as an email/socket webhook target without affecting other processes (Port 5004).

## Setup & Run

### 1. Database
Make sure you have MongoDB running on port 27017. You can easily spin it up using Docker:
\`\`\`bash
docker-compose up -d
\`\`\`

### 2. Install Dependencies
Run the install command to get all modules setup:
\`\`\`bash
npm run install-all
\`\`\`

### 3. Start the Platform
You only need ONE command to run the Frontend, Gateway, and ALL microservices at the same time:
\`\`\`bash
npm start
\`\`\`

### Use Instructions
1. Navigate to **http://localhost:5173/**
2. You will be prompted to login. Select **Customer**. Enter any name and a Table Number (e.g. 1).
3. If no recipes are shown on Home, click the *Load demo recipes* button.
4. Add items with *extras* and *quantity* to your beautifully designed Cart and hit **Place Order**.
5. Log out, then login as **Owner** (Username: \`admin\`, Password: \`admin\`).
6. Access your Dashboard to see the Live Orders stream updating across all tables!
