# My Energy App — Energy Data Space Integration

Ειδικό Θέμα: **Ανάλυση και αξιοποίηση δεδομένων ενέργειας μέσω dataspaces (CEEDS & EDDIE frameworks)**  
Αποθετήριο υλοποίησης του hands-on tutorial του ευρωπαϊκού πλαισίου [EDDIE (European Distributed Data Infrastructure for Energy)](https://github.com/eddie-energy/tutorial).

---

## 📌 Περιγραφή Έργου

Η εφαρμογή αποτελεί μια πλήρη full-stack υλοποίηση διασύνδεσης με ευρωπαϊκούς χώρους ενεργειακών δεδομένων (Energy Data Spaces). Χρησιμοποιώντας το πλαίσιο **EDDIE**, η εφαρμογή επιτρέπει σε καταναλωτές ενέργειας να παρέχουν ρητή συγκατάθεση (Consent Management κατά GDPR) για την ασφαλή ανάκτηση:
1. **Master Data (Στοιχεία Μετρητή & Σύμβασης)**
2. **Validated Historical Consumption Data (Ιστορικά δεδομένα κατανάλωσης kWh)**

---

## 🏛 Αρχιτεκτονική Συστήματος

Το σύστημα απαρτίζεται από τρία βασικά επίπεδα (Layers):

```text
+--------------------------------------------------------------------------+
|                        Frontend (Angular 19+)                            |
|  - Keycloak JS (OAuth2 / OIDC Login)                                     |
|  - EDDIE Connect Button (<eddie-connect-button> Web Component)           |
|  - Προβολή ενεργών συνδέσεων χρήστη & τελευταίας μέτρησης κατανάλωσης    |
|  - Διαδραστικά γραφήματα χρονοσειρών (ApexCharts: φίλτρα, zoom, refresh) |
+------------------------------------+-------------------------------------+
                                     |
                                     v
+------------------------------------+-------------------------------------+
|                     Backend (Spring Boot 4)                              |
|  - OAuth2 Resource Server (JWT verification μέσω Keycloak)               |
|  - Reactive WebClient (SSE streaming: Status & CIM v1.04 VHDEnvelope)    |
|  - Spring Data JPA (UserConnection & MeterReading persistence)           |
|  - REST APIs (/api/me, /api/connections, /api/readings[/latest])         |
+------------------------------------+-------------------------------------+
                                     |
                                     v
+--------------------------------------------------------------------------+
|                 Docker Infrastructure & Data Space Services              |
|  - EDDIE Framework (ghcr.io/eddie-energy/eddie)                          |
|  - Keycloak IAM (Identity & Access Management, Port 8888)                |
|  - PostgreSQL 17 (Databases: eddie & tutorial, Port 5432)                |
|  - Apache Kafka (Event Streaming, Port 9092/9094)                        |
|  - RabbitMQ 4 (AMQP Message Broker & Management UI, Port 5672/15672)     |
|  - Grafana LGTM (OpenTelemetry, Loki, Mimir, Tempo, Grafana, Port 3000)  |
|  - Mailpit (Local SMTP Server & Alert Web Inbox, Port 8025)              |
+--------------------------------------------------------------------------+
```

---

## 🚀 Πρόοδος Υλοποίησης (Tutorial Milestones)

- [x] **Day 1 — First Contact & Simulated Flow**: Εγκατάσταση EDDIE & PostgreSQL μέσω Docker Compose, ορισμός `data-needs.json`, ενσωμάτωση του EDDIE Connect button και λήψη πρώτων δεδομένων CIM μέσω REST.
- [x] **Day 2 — Real Region Connectors**: Εννοιολογική μελέτη και σύγκριση πραγματικών ευρωπαϊκών διασυνδέσεων (Γαλλία/Enedis - OAuth 2.0, Αυστρία/EDA - ebXML μέσω PontonXP Messenger).
- [x] **Day 3 — Outbound Connectors (REST, Kafka, AMQP)**: Ενεργοποίηση και δοκιμή των τριών μηχανισμών παράδοσης δεδομένων (REST polling, Kafka event streaming, RabbitMQ message queues).
- [x] **Day 4 — Permission Lifecycle & Tracing**: Μελέτη του κύκλου ζωής συγκατάθεσης (`CREATED`, `REVOKED`, `TERMINATED`) και ιχνηλασιμότητα με `permissionId`, `connectionId` και `dataNeedId`.
- [x] **Day 5 — Full-Stack Application Setup**:
  - Ενσωμάτωση **Keycloak** (Tutorial Realm, Client, Users) για authentication.
  - Δημιουργία **Spring Boot Backend** (OAuth2 Resource Server, DB integration).
  - Δημιουργία **Angular Frontend** με προστατευμένο login και ενσωμάτωση του EDDIE button.
- [x] **Day 6 — User-Bound Connections**:
  - Δυναμική συσχέτιση αδειών με τον συνδεδεμένο χρήστη (Keycloak User ID ως `connection-id`).
  - Ανάπτυξη Persistence Layer στο Backend (Entity `UserConnection`, Spring Data `UserConnectionRepository`).
  - Υλοποίηση streaming πραγματικού χρόνου (Server-Sent Events) με `WebClient` και Java Record `ConnectionStatusMessage`.
  - Εμπλουτισμός του Angular UI με αυτόματη φόρτωση και προβολή των ενεργών συνδέσεων (`CREATED`).
- [x] **Day 7 — Persistence & Raw Data Exploration**:
  - Ενεργοποίηση εκπομπής ανεπεξέργαστων ενεργειακών δεδομένων (`EDDIE_RAW_DATA_OUTPUT_ENABLED=true`) και εξερεύνηση της δομής `rawPayload`.
  - Κατανάλωση SSE stream από το `/agnostic/raw-data-messages` μέσω `EddieRestClient` (`RawDataMessage`, `SimulationMeterReading`).
  - Δημιουργία JPA Entity `MeterReading` με σύνθετο πρωτεύον κλειδί `(permissionId, timestamp)`, `MeterReadingRepository` με native PostgreSQL query (`SELECT DISTINCT ON`), `MeterReadingService` και `MeterReadingController` (`GET /api/readings/latest`).
  - Προβολή της τελευταίας μέτρησης κατανάλωσης ανά σύνδεση στο Angular UI μέσω reactive signal (`Map`).
- [x] **Day 9 — Observability & Logging**:
  - Ενσωμάτωση του **Grafana LGTM stack** (`grafana/otel-lgtm`) στο Docker Compose για συλλογή και προβολή logs (Loki), metrics (Mimir) και traces (Tempo).
  - Ενεργοποίηση **OpenTelemetry (OTLP)** και δομημένης καταγραφής **ECS** στο EDDIE μέσω `.env`.
  - Προσθήκη τοπικού SMTP server **Mailpit** (`axllent/mailpit`) και υλοποίηση **Contact Point** & **Alert Rule** (`EDDIE Simulation Running`) με LogQL query και επιβεβαίωση λήψης alert email.
- [x] **Day 10 — Client Libraries & Versioning**:
  - Προσθήκη της επίσημης βιβλιοθήκης **`energy.eddie:cim:3.8.0`** στο `build.gradle`.
  - Μετάβαση από Raw Data σε τυποποιημένο **CIM v1.04** (`VHDEnvelope`) στο `EddieRestClient` (`/cim_1_04/validated-historical-data-md`) και στο `MeterReadingService` (`TimeSeries → Periods → Points`).
  - Αφαίρεση custom raw DTOs (`RawDataMessage`, `SimulationMeterReading`), καθιστώντας την εφαρμογή συμβατή με οποιονδήποτε ευρωπαϊκό region connector.
- [x] **Day 12 — Time-Series Visualization**:
  - Προσθήκη native PostgreSQL aggregation query (`date_bin`, `SUM`, `jsonb`) στο `MeterReadingRepository` και έκθεση του endpoint `GET /api/readings` (`from`, `to`, `interval`).
  - Ενσωμάτωση **ApexCharts** (`apexcharts`, `ng-apexcharts`) στο Angular frontend με νέο standalone component `Chart` (`<app-chart />`), Angular Signals (Angular 22), φίλτρα **From / To / Interval**, zoom και αυτόματη ανανέωση ανά 10 δευτερόλεπτα.

---

## 🛠 Οδηγίες Εκτέλεσης (Quick Start)

### 1. Εκκίνηση Υποδομής (Docker)
Βεβαιωθείτε ότι το Docker Desktop είναι ανοιχτό και εκτελέστε:
```powershell
docker compose up -d
```
*Υπηρεσίες:*
* EDDIE UI: http://localhost:8080/demo
* EDDIE REST APIs: http://localhost:9090
* Keycloak Admin: http://localhost:8888 (admin / admin)
* RabbitMQ Console: http://localhost:15672 (guest / guest)
* Grafana (Observability & Alerts): http://localhost:3000 (admin / admin)
* Mailpit (Alert Email Inbox): http://localhost:8025

### 2. Εκκίνηση Backend (Spring Boot)
```powershell
cd backend
./gradlew bootRun
```
*Τρέχει στη θύρα `8082` και επικυρώνει JWT tokens από το Keycloak.*

### 3. Εκκίνηση Frontend (Angular)
```powershell
cd frontend
npm start
```
*Η εφαρμογή είναι διαθέσιμη στο http://localhost:4200 με αυτόματη ανακατεύθυνση στο Keycloak για είσοδο (`eddie` / `eddie`).*

---

## 📚 Τεχνολογίες & Πρότυπα
* **Data Space Protocols**: EDDIE Framework, IEC Common Information Model (CIM v1.04 / `energy.eddie:cim`)
* **Security & Auth**: OAuth 2.0, OpenID Connect (OIDC), JWT, Keycloak
* **Backend**: Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Reactive WebClient, Hibernate, PostgreSQL
* **Frontend**: TypeScript, Angular 22 (Signals), ApexCharts (`ng-apexcharts`), HTML5 Custom Web Components
* **Message Brokers**: Apache Kafka, RabbitMQ (AMQP)
* **Observability**: OpenTelemetry (OTLP), Grafana LGTM (Loki, Mimir, Tempo), ECS Structured Logging, Mailpit
* **DevOps**: Docker, Docker Compose