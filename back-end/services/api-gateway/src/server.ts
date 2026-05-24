import app from "./app";

const PORT = process.env.GATEWAY_PORT || 5000;

app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
  console.log("Routing requests to microservices:");
  console.log("  /api/auth -> Auth Service (5001)");
  console.log("  /api/users -> User Service (5002)");
  console.log("  /api/courses -> Course Service (5003)");
  console.log("  /api/lessons -> Lesson Service (5004)");
  console.log("  /api/enrollments -> Enrollment Service (5005)");
  console.log("  /api/metadata -> Metadata Service (5006)");
  console.log("  /api/reviews -> Reviews Service (5007)");
  console.log("  /api/recommendations -> Recommendations Service (5008)");
  console.log("  /api/payments -> Payment Service (5009)");
});
