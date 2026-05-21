# Caching Strategy: Redis / Valkey

To ensure a "snappy" and premium user experience, Urpave Abroad implements an aggressive caching layer using Redis (compatible with Valkey).

## Cache Targets

1. **Static/Slow Content**:
   - University and Course lists (Updated rarely by admins).
   - Scholarship details.
2. **User Context**:
   - Notifications for the currently logged-in student.
   - Latest application status.
3. **Operational State**:
   - Rate limiting counters (IP-based and User-based).
   - Temporary session tokens.

## Cache Invalidation (Write-Through / Eviction)

| Action | Cache Impact | Strategy |
|--------|--------------|----------|
| **Admin updates University** | Clear `university_list` | Manual Invalidation |
| **Student submits application** | Clear `apps:{student_id}` | Event-Driven Invalidation |
| **Rate Limit check** | Increment counter | Automatic Expiry (60s) |

## Implementation Logic

- **Graceful Fallback**: If Redis is offline, the services query the database directly. This prevents a cache failure from becoming a system-wide outage.
- **TTL (Time To Live)**: 
  - 1 hour for content (Universities).
  - 5 minutes for personal notifications.
  - 60 seconds for rate limits.

## Performance Gains

By caching the University list, we reduce the load on PostgreSQL and decrease the API response time from ~150ms to ~10ms for the student landing page.
