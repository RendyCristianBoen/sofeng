Product Backlog & Sprint Planning
NFC Top-up Mobile Banking System
Case Study 4: Top-up Prepaid Card with NFC
📋 PRODUCT BACKLOG ITEMS
ID	    Deskripsi	                                    Estimasi (SP)	Prioritas	Sprint	Status
B1	    User Authentication & Registration System	    5	            High	    1	    ✅ Done
B2	    Mobile App UI/UX Design & Components	        8	            High	    1	    ✅ Done
B3	    Top-up Amount Selection & Validation	        3	            High	    1	    ✅ Done
B4	    NFC Session Management (60s timeout)	        5	            High	    2	    ✅ Done
B5	    Core Banking Integration Simulation	            3	            High	    2	    ✅ Done
B6	    NFC Issuer Gateway Integration & Simulation	    8	            High	    2	    ✅ Done
B7	    Transaction Rollback & Compensation Mechanism	5	            High	    2	    ✅ Done
B8	    Promo & Cashback System	                        5	            Medium	    3       ✅ Done
B9	    Loyalty Points Accumulation & Management	    3	            Medium	    3	    ✅ Done
B10	    Transaction History & Audit Trail	            3	            Medium	    3	    ✅ Done
B11	    Error Handling & User Notifications	            3	            Medium	    3	    ✅ Done
B12	    Performance Optimization & Caching	            5	            Low	        4	    🔄 Future
B13	    Advanced Reporting & Analytics	                8	            Low	        4	    🔄 Future
B14	    Multi-language Support	                        5	            Low	        4	    🔄 Future
Total Story Points: 61 SP
Completed: 46 SP (75%)
Remaining: 15 SP (25%)

SPRINT PLANNING
SPRINT 1 - Foundation & Basic Flow (Minggu 1-2)
Goal: Basic authentication + UI + amount selection

text
Duration: 2 weeks
Velocity: 16 SP
Team: 3 Developers, 1 QA, 1 Product Owner
✅ Deliverables:
  - Login/Register system
  - Mobile app UI design
  - Amount selection & validation
  - Basic navigation
Sprint 1 Backlog:

B1: User Authentication & Registration (5 SP)

B2: Mobile App UI/UX Design (8 SP)

B3: Top-up Amount Selection (3 SP)

SPRINT 2 - Core NFC Integration (Minggu 3-4)
Goal: Complete NFC top-up flow with error handling

text
Duration: 2 weeks  
Velocity: 21 SP
Team: 3 Developers, 1 QA, 1 Product Owner
✅ Deliverables:
  - NFC session management
  - Bank integration simulation
  - NFC gateway integration
  - Rollback mechanism
Sprint 2 Backlog:

B4: NFC Session Management (5 SP)

B5: Core Banking Integration (3 SP)

B6: NFC Issuer Gateway (8 SP)

B7: Transaction Rollback (5 SP)

SPRINT 3 - Enhanced Features (Minggu 5-6)
Goal: Promo system + loyalty + history + error handling

text
Duration: 2 weeks
Velocity: 14 SP  
Team: 3 Developers, 1 QA, 1 Product Owner
✅ Deliverables:
  - Promo & cashback system
  - Loyalty points management
  - Transaction history
  - Comprehensive error handling
Sprint 3 Backlog:

B8: Promo & Cashback System (5 SP)

B9: Loyalty Points Management (3 SP)

B10: Transaction History (3 SP)

B11: Error Handling (3 SP)

SPRINT 4 - Optimization (Minggu 7-8)
Goal: Performance + advanced features

text
Duration: 2 weeks
Velocity: 15 SP
Team: 3 Developers, 1 QA, 1 Product Owner
✅ Deliverables:
  - Performance optimization
  - Advanced reporting
  - Multi-language support
Sprint 4 Backlog:

B12: Performance Optimization (5 SP)

B13: Advanced Reporting (8 SP)

B14: Multi-language Support (5 SP)

✅ DEFINITION OF DONE (DoD)
Technical DoD:
✅ Unit Test Coverage ≥70% untuk critical paths

✅ Integration Testing dengan NFC simulator

✅ Happy Path Testing passed semua scenarios

✅ Error Handling cover semua exception cases

✅ Performance response time <2 detik untuk main flows

✅ Security input validation & SQL injection prevention

Quality DoD:
✅ Code Review completed oleh minimum 1 developer

✅ UI/UX Consistency sesuai design system

✅ Cross-browser/device testing completed

✅ Accessibility basic compliance (WCAG 2.1 AA)

Business DoD:
✅ Acceptance Criteria semua terpenuhi

✅ Product Owner review & acceptance

✅ Documentation updated (API docs, user guide)

✅ Deployment to staging environment successful

NFC-Specific DoD:
✅ Session Timeout 60 detik working correctly

✅ Rollback Mechanism trigger on NFC failure

✅ Audit Trail mencatat semua attempt & status

✅ Circuit Breaker prevent system overload on NFC failures

✅ Retry Logic maximum 3 attempts dengan cool-down

BURNDOWN CHART PROJECTION
text
Story Points
70 | 
60 | 
50 | 
40 | 
30 | 
20 | 
10 | 
0  |_________________________
   S1    S2    S3    S4
   
Progress: ██████████ 75% Complete
Remaining: ███ 25%

SPRINT SUCCESS METRICS
Sprint 1 Metrics:
Velocity: 16/16 SP (100%)

Bugs: ≤5 critical issues

Test Coverage: ≥60%

Sprint 2 Metrics:
Velocity: 21/21 SP (100%)

NFC Success Rate: ≥98% simulation

Rollback Success: 100% test cases

Sprint 3 Metrics:
Velocity: 14/14 SP (100%)

Promo Accuracy: 100% calculation

User Satisfaction: ≥4/5 rating

Overall Project:
Total Timeline: 8 weeks

Total Budget: 61 story points

Team Size: 3 developers + 1 QA + 1 PO

Success Criteria: All core NFC functionality delivered