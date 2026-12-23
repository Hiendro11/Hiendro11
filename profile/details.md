<details>
<summary>Project case studies</summary>

### tracking-order

- Uses JPA optimistic locking with `@Version` for competing inventory updates.
- Reserves inventory during checkout and tracks reservation state through order creation.
- Reuses the original order when checkout is retried with the same request key.

### concert-ticket-booking

- Uses a conditional SQL update to decrement ticket inventory only when enough stock remains.
- Runs TypeScript concurrency tests for ticket inventory, idempotency, voucher limits and cancellation, alongside Jest and Supertest for API tests.

### Remote Patient Monitoring

- Four-person team project for streaming vitals and managing medication reminders.
- Uses Temporal workflows to persist reminder and alert evaluation state across worker restarts.
- Uses Redis to cache recent measurements and publish user and chat events to WebSocket subscribers.
- Streams readings over WebSocket and routes critical alerts to SMS and push notifications.

### More projects

| Project | Focus |
| --- | --- |
| Mobile Music App | Kotlin Android app with synchronized lyrics, playlists and ZaloPay integration. |
| [YouManage](https://github.com/bktrung/intro2se-cq22_3-group15) | Team project using Redis as the Django Channels layer, Celery broker and Celery result backend. |
| MentorHub | Mentor matching and real-time chat with TypeScript, Express and Socket.IO. |

</details>

<details>
<summary>Full technology index</summary>

- **Java & Spring** · Java, Spring Boot, Spring Data JPA, Spring Security, Hibernate, Maven
- **Services & APIs** · Go, Gin, TypeScript, Node.js, NestJS, Express, Python, Django
- **Databases & storage** · MySQL, PostgreSQL, MongoDB, Redis, Elasticsearch, MinIO, Prisma
- **Messaging & workflows** · Apache Kafka, RabbitMQ, Redis Pub/Sub, Temporal, Celery, WebSocket, Socket.IO
- **Containers & cloud** · Docker, Docker Compose, Kubernetes, Helm, Terraform, AWS EC2, Nginx
- **CI/CD & code quality** · GitHub Actions, GitLab CI/CD, SonarQube, Git, Linux
- **Observability** · OpenTelemetry, Prometheus, Grafana, Loki
- **Testing & load** · JUnit 5, Mockito, Jest, Supertest, Testcontainers, k6

</details>
