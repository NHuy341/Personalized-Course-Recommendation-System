import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
    exposedHeaders: ["Set-Cookie"],
  })
);

app.use((req, res, next) => {
  console.log(`[Gateway] ${req.method} ${req.url}`);
  next();
});

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "API Gateway is running",
    services: {
      auth: "http://localhost:5001/api/auth",
      users: "http://localhost:5002/api/users",
      courses: "http://localhost:5003/api/courses",
      lessons: "http://localhost:5004/api/lessons",
      enrollments: "http://localhost:5005/api/enrollments",
      payments: "http://localhost:5009/api/payments",
      metadata: "http://localhost:5006/api/metadata",
      reviews: "http://localhost:5007/api/reviews",
      recommendations: "http://localhost:5008/api/recommendations",
    },
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      courses: "/api/courses",
      lessons: "/api/lessons",
      enrollments: "/api/enrollments",
      payments: "/api/payments",
      metadata: "/api/metadata",
      reviews: "/api/reviews",
      recommendations: "/api/recommendations",
    },
  });
});

// Health check endpoint
app.get("/health", async (req, res) => {
  const services = {
    auth: "http://localhost:5001",
    users: "http://localhost:5002",
    courses: "http://localhost:5003",
    lessons: "http://localhost:5004",
    enrollments: "http://localhost:5005",
    payments: "http://localhost:5009",
    metadata: "http://localhost:5006",
    reviews: "http://localhost:5007",
    recommendations: "http://localhost:5008",
  };

  const status: any = {};

  for (const [name, url] of Object.entries(services)) {
    try {
      const healthPath =
        name === "auth"
          ? "/api/auth/health"
          : name === "payments"
          ? "/api/payments/health"
          : `/api/${name}/health`;
      const response = await fetch(`${url}${healthPath}`, {
        method: "GET",
        signal: AbortSignal.timeout(2000),
      });
      status[name] = response.ok ? "up" : "down";
    } catch (err) {
      status[name] = "down";
    }
  }

  res.json({
    gateway: "up",
    services: status,
  });
});

const proxyOptions = {
  changeOrigin: true,
  cookieDomainRewrite: "localhost",
  logLevel: "debug",
  onProxyReq: (proxyReq: any, req: any) => {
    if (req.headers.cookie) {
      proxyReq.setHeader("Cookie", req.headers.cookie);
    }
    if (req.headers.authorization) {
      proxyReq.setHeader("Authorization", req.headers.authorization);
    }
    if (req.headers["content-type"]) {
      proxyReq.setHeader("Content-Type", req.headers["content-type"]);
    }
    console.log(`[Proxy] ${req.method} ${req.url} -> ${proxyReq.path}`);
    if (req.body && Object.keys(req.body).length > 0) {
      console.log(`[Proxy] Body:`, JSON.stringify(req.body));
    }
  },
  onProxyRes: (proxyRes: any, req: any, res: any) => {
    // Forward Set-Cookie headers
    const setCookieHeaders = proxyRes.headers["set-cookie"];
    if (setCookieHeaders) {
      res.setHeader("Set-Cookie", setCookieHeaders);
    }
    // Log for debugging
    console.log(
      `[Proxy] Response ${proxyRes.statusCode} for ${req.method} ${req.url}`
    );
  },
  onError: (err: any, req: any, res: any) => {
    console.error("Proxy error:", err.message);
    console.error("Request URL:", req.url);
    console.error("Request method:", req.method);
    if (!res.headersSent) {
      res.status(502).json({
        message: "Service unavailable",
        error:
          "The requested microservice is not available. Please ensure all services are running.",
        target: req.url,
      });
    }
  },
  // Handle timeout
  timeout: 30000,
};

// Proxy routes to microservices
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: "http://localhost:5001",
    ...proxyOptions,
  })
);

app.use(
  "/api/users",
  createProxyMiddleware({
    target: "http://localhost:5002",
    ...proxyOptions,
  })
);

app.use(
  "/api/courses",
  createProxyMiddleware({
    target: "http://localhost:5003",
    ...proxyOptions,
  })
);

app.use(
  "/api/lessons",
  createProxyMiddleware({
    target: "http://localhost:5004",
    ...proxyOptions,
  })
);

app.use(
  "/api/enrollments",
  createProxyMiddleware({
    target: "http://localhost:5005",
    ...proxyOptions,
  })
);

app.use(
  "/api/payments",
  createProxyMiddleware({
    target: "http://localhost:5009",
    ...proxyOptions,
  })
);

app.use(
  "/api/metadata",
  createProxyMiddleware({
    target: "http://localhost:5006",
    ...proxyOptions,
  })
);

app.use(
  "/api/reviews",
  createProxyMiddleware({
    target: "http://localhost:5007",
    ...proxyOptions,
  })
);

app.use(
  "/api/recommendations",
  createProxyMiddleware({
    target: "http://localhost:5008",
    ...proxyOptions,
  })
);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
    path: req.path,
    method: req.method,
  });
});

export default app;
