# Redis Caching Strategy
- **University/Program List**: Cached for 1 hour to reduce DB load.
- **Application Status**: Cached and invalidated on update.
- **Rate Limiting**: Used by API Gateway to prevent abuse.
- **Session/Token Cache**: Used for fast JWT validation or revocation.
