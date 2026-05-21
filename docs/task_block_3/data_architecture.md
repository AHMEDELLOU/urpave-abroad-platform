# Data Architecture: RDBMS + NoSQL + Cold Storage

Urpave Abroad uses a polyglot persistence strategy to balance data integrity, flexibility, and cost-effectiveness.

## Storage Strategy

| Type | Technology | Usage | Rationale |
|------|------------|-------|-----------|
| **RDBMS** | **PostgreSQL** | Users, Roles, Applications, Payments, Universities | Structured data requiring ACID transactions and relational integrity. |
| **NoSQL** | **MongoDB** | Chat History, AI Logs, Event Payloads, Flexible Profiles | Unstructured or semi-structured data that grows rapidly and requires horizontal scaling. |
| **Object/Cold Storage** | **MinIO (S3)** | Passport Scans, Transcripts, PDF Receipts | Large binary files that are expensive to store in databases and require secure URL-based access. |
| **Cache** | **Redis / Valkey** | Session data, Rate limiting, University/Course lists | High-speed, in-memory access for frequently requested or transient data. |

## Detailed Breakdown

### 1. PostgreSQL (System of Record)
Stores the "Truth". 
- **Integrity**: Ensures that an application cannot exist without a user.
- **Transactions**: Guarantees that a payment record is always linked to a successful status update.

### 2. MongoDB (Analytics & Logs)
Stores the "Context".
- **AI Logs**: Every interaction with the Aira AI is stored here. Since LLM responses can vary in structure (JSON, Markdown, Lists), a document store is ideal.
- **Event Snapshots**: Full payloads of Kafka events are archived here for historical debugging.

### 3. MinIO (Assets)
Stores the "Files".
- **Scalability**: Can handle millions of files without degrading database performance.
- **Security**: Files are served via signed URLs, ensuring only authorized students/admins can view sensitive documents like passports.

## Tradeoffs

- **Consistency vs Availability**: We use PostgreSQL for high consistency where it matters (Payments) and MongoDB for high availability where speed is prioritized (Chat).
- **Complexity**: Managing three different storage engines increases operational overhead but prevents "Monolithic Database" bottlenecks.

**Why not only NoSQL?**
Without RDBMS, maintaining strict relationships between applications and payments would be complex and prone to data corruption during concurrent updates.
