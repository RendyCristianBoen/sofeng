# Compliance & Regulatory Requirements

## Bank Indonesia Regulations
- Transaction limits: Rp20.000 - Rp1.000.000
- Audit trail maintained for 5 years
- Real-time monitoring and reporting
- Customer data protection
- Maximum NFC session timeout: 60 seconds

## UU PDP (Data Privacy)
- Data encryption at rest and in transit
- User consent for data processing
- Right to erasure implemented
- Data breach notification procedures
- Personal data anonymization in logs

## Retention Policy
- Transaction data: 5 years
- Audit logs: 7 years  
- User data: Until account deletion request
- NFC session data: 30 days
- Promo history: 2 years

## Security Measures
- NFC session timeout: 60 seconds
- Circuit breaker for issuer connectivity
- Compensating transactions for rollbacks
- Trace ID for full audit trail
- Input validation for amount limits
- SQL injection prevention

## Technical Standards
- Success rate target: ≥98%
- Maximum processing time: 5 seconds
- Concurrent users support: 300 TPS
- Automatic retry mechanism
- Comprehensive error handling

## Monitoring & Alerting
- Real-time health checks
- Performance metrics tracking
- Error rate monitoring
- Circuit breaker status
- Session expiry alerts