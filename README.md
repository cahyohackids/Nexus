# 🚀 NEXUS - Distributed AI Telemetry & Anomaly Detection

Nexus is a premium, high-performance polyglot microservices architecture designed to process, analyze, and visualize system telemetry in real-time.

## 🌟 Architecture (Polyglot Microservices)

This project demonstrates proficiency across multiple domains and languages:

1. **Golang (API Gateway):** High-throughput WebSocket server built to handle massive concurrent connections and stream data efficiently.
2. **Python / FastAPI (AI Engine):** Machine Learning inference engine that receives telemetry and calculates anomaly risk scores dynamically.
3. **Vanilla JS & CSS (Frontend):** A custom-built, modern glassmorphism UI showing deep DOM manipulation and CSS mastery without relying on frameworks like Tailwind or React.
4. **DevOps (Docker):** Full containerization with Docker Compose orchestrating the multi-container network.

## 🛠 How to Run

Requirements: Docker & Docker Compose.

```bash
# Start all microservices
docker-compose up --build
```

### Accessing the System:
- **Dashboard UI**: `http://localhost:3000`
- **Go Gateway WS**: `ws://localhost:8080/stream`
- **ML Engine API**: `http://localhost:8000/docs`

## 🧠 Why this architecture?
- **Separation of Concerns**: ML processing is computationally expensive, separating it into Python allows horizontal scaling, while Go handles the I/O bound WebSocket streaming effortlessly.
- **Premium UI/UX**: The interface goes beyond a functional prototype to deliver a production-ready, beautiful aesthetic suitable for an enterprise monitoring platform.
