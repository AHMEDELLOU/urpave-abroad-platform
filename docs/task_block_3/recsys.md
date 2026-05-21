# Recommendation System: Personalized Student Journeys

Urpave Abroad uses a personalized recommendation engine to help students navigate the complex landscape of Russian higher education.

## Recommendation Approaches

### 1. Popularity Baseline (Heuristic)
- **Logic**: Recommends universities with the highest application and view counts.
- **Use Case**: New users (solving the **Cold Start Problem**).
- **Metric**: Click-Through Rate (CTR) on "Trending Universities".

### 2. Content-Based Filtering
- **Logic**: Matches student preferences (Field of study, Budget, City) against university profiles.
- **Implementation**: Uses a similarity score based on categorical matching.
- **Key Attributes**: Degree Level, Language (English/Russian), Tuition Fees.

### 3. Collaborative Filtering (Prototype)
- **Logic**: "Students like you also applied for..."
- **Implementation**: Analyzes historical application patterns to find similarities between students.

## Technical Implementation

- **Tracking**: User activity (views, clicks, searches) is emitted as Kafka events.
- **Serving**: Pre-computed recommendations are stored in Redis for sub-10ms response times.
- **Microservice**: Dedicated `recommendation_service` decoupled from the core application.

## Production Challenges

### 1. Cold Start
New students have no history. We mitigate this by asking a short onboarding questionnaire and showing popularity-based "Top Picks" initially.

### 2. Ethical Issues & Filter Bubbles
- **Bias**: If most students apply for Medicine in Moscow, the system might stop showing excellent Engineering programs in other cities.
- **Mitigation**: We include an "Explore More" component with randomized discovery logic to break the bubble.

### 3. Latency
Calculating complex similarity scores in real-time is expensive. We use a **Lambda Architecture** approach where heavy computations happen offline/async, and the API serves pre-calculated results from Redis.

## Metrics

- **ML Metrics**: Precision@K, Recall@K, Mean Reciprocal Rank (MRR).
- **Business Metrics**: Conversion Rate (Application started vs. Recommended link clicked), Time-to-Application.
