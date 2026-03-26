const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Logging middleware
app.use((req, res, next) => {
  console.log(`API Gateway: ${req.method} ${req.originalUrl} -> ${req.url}`);
  next();
});

// Microservice routes
app.use('/api/users', createProxyMiddleware({ 
  target: 'http://localhost:5001', 
  changeOrigin: true,
  pathRewrite: { '^/api/users': '' }
}));
app.use('/api/recipes', createProxyMiddleware({ 
  target: 'http://localhost:5002', 
  changeOrigin: true,
  pathRewrite: { '^/api/recipes': '' },
  onProxyReq: (proxyReq, req, res) => {
    console.log('Proxying recipes:', req.method, req.originalUrl, '->', proxyReq.path);
  }
}));
app.use('/api/orders', createProxyMiddleware({ 
  target: 'http://localhost:5003', 
  changeOrigin: true,
  pathRewrite: { '^/api/orders': '' }
}));
app.use('/api/notifications', createProxyMiddleware({ 
  target: 'http://localhost:5004', 
  changeOrigin: true,
  pathRewrite: { '^/api/notifications': '' }
}));
app.use('/api/config', createProxyMiddleware({ 
  target: 'http://localhost:5005', 
  changeOrigin: true,
  pathRewrite: { '^/api/config': '' }
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
