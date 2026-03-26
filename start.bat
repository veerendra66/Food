@echo off
echo Starting Food Ordering Microservices Application...
echo.

echo Starting MongoDB...
start "MongoDB" node start-mongo.js

timeout /t 3 /nobreak > nul

echo Starting API Gateway...
start "API Gateway" node api-gateway/server.js

echo Starting User Service...
start "User Service" node user-service/server.js

echo Starting Config Service...
start "Config Service" node config-service/server.js

echo Starting Recipe Service...
start "Recipe Service" node recipe-service/server.js

echo Starting Order Service...
start "Order Service" node order-service/server.js

echo Starting Notification Service...
start "Notification Service" node notification-service/server.js

echo Starting Frontend...
cd frontend
start "Frontend" cmd /c "npm run dev"

cd ..
echo.
echo All services are starting up...
echo Frontend will be available at: http://localhost:5173/
echo Press any key to exit (services will keep running)...
pause > nul