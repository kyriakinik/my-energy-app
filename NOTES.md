# Σημειώσεις Ειδικού Θέματος - EDDIE Tutorial

## Day 1: First Contact & Simulated Flow (Πρώτη Επαφή & Προσομοίωση)

### 1. Τι πετύχαμε σήμερα:
- Στήσαμε το EDDIE framework και τη βάση PostgreSQL τοπικά μέσω Docker Compose.
- Ορίσαμε τις μεταβλητές περιβάλλοντος (.env) για σύνδεση στη βάση και ενεργοποίηση του Simulation connector.
- Δημιουργήσαμε τα "Data Needs" (data-needs.json) για Master Data και Validated Historical Data.
- Ενσωματώσαμε το Custom Web Component κουμπί (<eddie-connect-button>) σε δική μας ιστοσελίδα (index.html).
- Ολοκληρώσαμε τη ροή συγκατάθεσης (permission flow) ως χρήστες και στείλαμε δοκιμαστικές μετρήσεις.
- Επαληθεύσαμε την άφιξη των δεδομένων μέσω REST Outbound Connectors (θύρα 9090).

### 2. Βασικές Έννοιες & Ορολογία:
- **EDDIE (European Distributed Data Infrastructure for Energy):** Ανοιχτό λογισμικό που λειτουργεί ως ενδιάμεσος (data space connector) για ομογενοποιημένη πρόσβαση σε ενεργειακά δεδομένα στην Ευρώπη με συγκατάθεση χρήστη.
- **Master Data (Account):** Στατικά στοιχεία μετρητή και σύμβασης (π.χ. αριθμός παροχής, ισχύς).
- **Validated Data:** Επικυρωμένες χρονοσειρές κατανάλωσης (kWh) ανά διάστημα (π.χ. ημέρα/ώρα).
- **ISO 8601 Duration:** Πρότυπο διαστημάτων (π.χ. -P3M = 3 μήνες πίσω, P1D = ανάλυση ανά 1 ημέρα).
- **CIM (Common Information Model):** Το ευρωπαϊκό πρότυπο μοντέλο δεδομένων (σε XML/JSON) για την ανταλλαγή ενεργειακών δεδομένων.
- **Connection ID:** Το ID σύνδεσης που γεφυρώνει τον χρήστη της εφαρμογής μας με τα δεδομένα που επιστρέφει το EDDIE.

### 3. Ports & Endpoints:
- `http://localhost:8080/demo`: Δοκιμαστική σελίδα του EDDIE.
- `http://localhost:8080/lib/eddie-components.js`: Βιβλιοθήκη JavaScript για το κουμπί.
- `http://localhost:9090/outbound-connectors/rest/agnostic/connection-status-messages`: REST endpoint για κατάσταση αδειών (CREATED κ.λπ.).
- `http://localhost:9090/outbound-connectors/rest/cim_0_82/validated-historical-data-md`: REST endpoint για μετρήσεις κατανάλωσης σε CIM format.

## Day 2: Real Region Connectors (Πραγματικοί Συνδετήρες Περιοχών)

### 1. Βασικό Συμπέρασμα:
- Στην Ευρώπη υπάρχει έντονος κατακερματισμός: κάθε χώρα έχει διαφορετικές τεχνολογίες πρόσβασης (π.χ. OAuth 2.0 στη Γαλλία/Enedis, ebXML/Ponton Messenger στην Αυστρία/EDA).
- Το EDDIE λειτουργεί ως **επίπεδο αφαίρεσης (Abstraction Layer)**: κρύβει όλη την πολυπλοκότητα των εθνικών πρωτοκόλλων.
- Η δική μας εφαρμογή καταναλώνει πάντα την ίδια ενιαία μορφή δεδομένων (CIM), ανεξάρτητα από τη χώρα προέλευσης.
- Η προσθήκη νέας χώρας γίνεται αποκλειστικά μέσω ρυθμίσεων (environment variables στο `.env`) χωρίς καμία αλλαγή στον κώδικα της εφαρμογής μας.

## Day 3: Outbound Connectors (REST, Kafka, AMQP)

### 1. Πώς φεύγουν τα δεδομένα από το EDDIE:
- **REST Connector (Port 9090):** 
  - Pull/Polling μοντέλο.
  - Απλό στη χρήση, αλλά τα μηνύματα παραμένουν στη μνήμη μόνο 48 ώρες.
  - Επιστρέφει δεδομένα σε JSON, XML ή SSE.
- **Kafka Connector (Port 9092 / 9094):** 
  - Push/Streaming μοντέλο.
  - Μεγάλη κλίμακα, ανθεκτικότητα (log-based durability), ιδανικό για Big Data.
  - Χωρίζει τα δεδομένα σε topics ανά τύπο (π.χ. `ep.eddie.cim_0_82.validated-historical-data-md`).
- **AMQP / RabbitMQ (Port 5672 / Web UI: 15672):** 
  - Push μοντέλο βασισμένο σε ουρές (Queues).
  - Εγγυήσεις παράδοσης, acknowledgements και Dead-Letter Queues.
  - Παρέχει γραφικό περιβάλλον διαχείρισης (Management Dashboard).

### 2. Συμπέρασμα Αρχιτεκτονικής:
Και οι 3 connectors λαμβάνουν **τα ίδια ακριβώς μηνύματα**. Η επιλογή εξαρτάται από τις ανάγκες της εφαρμογής μας:
- Στις επόμενες μέρες (Day 5-8) θα χτίσουμε ένα Spring Backend που αρχικά θα καταναλώνει από το REST, και αργότερα θα δούμε και event-driven επεξεργασία.

## Day 4: Process Integration and Permission Lifecycle (Κύκλος Ζωής Αδειών & Ιχνηλασιμότητα)

### 1. Καταστάσεις Άδειας (Permission States):
- `CREATED`: Η άδεια ενεργοποιήθηκε επιτυχώς από τον χρήστη και ξεκινά η ροή ενεργειακών δεδομένων.
- `REVOKED`: Ο καταναλωτής ανακάλεσε τη συγκατάθεσή του μέσω του διαχειριστή/παρόχου του (απαίτηση GDPR).
- `TERMINATED`: Η δική μας εφαρμογή τερμάτισε την άδεια (π.χ. διαγραφή λογαριασμού πελάτη).

### 2. Βασικά Κλειδιά Ιχνηλασιμότητας (Tracing Identifiers):
- `permissionId`: Μοναδικό αναγνωριστικό της άδειας σε όλο το σύστημα (π.χ. `pm::...::1`).
- `connectionId`: Εσωτερικό αναγνωριστικό της εφαρμογής μας που αντιστοιχίζει την άδεια με τον συγκεκριμένο χρήστη (User ID).
- `dataNeedId`: Το αναγνωριστικό του τύπου δεδομένων που ζητήθηκαν (Master data vs Ιστορικά 3 μηνών).

### 3. Ανάκτηση & Επεξεργασία μέσω Τερματικού:
- Χρήση του `curl.exe` για ανάκτηση των μηνυμάτων από το REST API:
  `curl.exe -s http://localhost:9090/outbound-connectors/rest/agnostic/connection-status-messages`
- Χρήση του `ConvertFrom-Json` στο PowerShell (το αντίστοιχο του εργαλείου `jq` των Linux/Mac) για μορφοποίηση των δεδομένων (pretty-printing):
  `curl.exe -s http://localhost:9090/outbound-connectors/rest/agnostic/connection-status-messages | ConvertFrom-Json`


## Day 5 — Application Skeleton (Full-Stack Setup)

### 1. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ Browser / Angular Frontend ] (port 4200)
       │  ▲
       │  │ 1. OIDC Login / Redirect (PKCE)
       ▼  │ 2. Έκδοση JWT Bearer Token
[ Keycloak IAM Server ] (port 8888)
       
       │
       │ 3. HTTP GET /api/me (Header: Authorization: Bearer <JWT>)
       ▼
[ Spring Boot Backend ] (port 8082 - OAuth2 Resource Server)
       │  ▲
       │  │ (Επαλήθευση JWT μέσω Keycloak Issuer URI)
       ▼  │
[ PostgreSQL Database ] (port 5432 - Database: tutorial)

       ▲
       │ 4. Φόρτωση Web Component (<eddie-connect-button>)
[ EDDIE Core Service ] (port 8080)
```

---

### 2. Βασικές Έννοιες & Ορολογία

* **Keycloak (IAM - Identity & Access Management):** 
  * Λειτουργεί ως Authorization Server για OpenID Connect / OAuth2. Αναλαμβάνει τη διαχείριση χρηστών, σελίδες login/registration και έκδοση ψηφιακά υπογεγραμμένων JWT tokens.
* **Realm (`tutorial-realm`):** 
  * Ένας αυτόνομος χώρος ασφαλείας (security domain/tenant) μέσα στο Keycloak, απομονωμένος από το `master` realm.
* **Public Client vs Confidential Client:** 
  * Η **Angular** είναι Single Page Application (SPA) που τρέχει στον browser του χρήστη, επομένως δεν μπορεί να αποκρύψει με ασφάλεια μυστικό κλειδί (Client Secret). Ορίζεται ως `publicClient: true` και προστατεύεται μέσω **PKCE** (Proof Key for Code Exchange) και αυστηρών `redirectUris`.
* **OAuth2 Resource Server:** 
  * Ο ρόλος του Spring Boot backend. Δεν διατηρεί session (stateless), αλλά επαληθεύει την υπογραφή του Bearer JWT token μέσω του Keycloak issuer URI.
* **Web Components (`<eddie-connect-button>`):** 
  * Custom HTML στοιχείο που σερβίρεται αυτόνομα από το EDDIE Core (`/lib/eddie-components.js`). Ενσωματώνεται στην Angular με χρήση του `CUSTOM_ELEMENTS_SCHEMA`.

---

### 3. Τεχνικά Βήματα Υλοποίησης

#### Α. Υποδομή Docker (`docker-compose.yml` & `keycloak.json`)
* **Keycloak Service:** Image `quay.io/keycloak/keycloak:26.6.0`, port mapping `8888:8080`, αυτόματη εισαγωγή realm μέσω mount του `keycloak.json` στο `/opt/keycloak/data/import/realm.json:ro`.
* **Database Setup (`db.sql`):** Δημιουργία ξεχωριστής βάσης και χρήστη `tutorial` στην PostgreSQL, και έκθεση της θύρας `5432:5432`.

#### Β. Spring Boot Backend (`backend/`)
* **Τεχνολογίες:** Java 21 LTS, Spring Boot, Gradle, Spring Security OAuth2 Resource Server, Spring Data JPA, PostgreSQL Driver.
* **Ρυθμίσεις (`application.properties`):** Θύρα λειτουργίας `8082`, ορισμός `issuer-uri` στο Keycloak (`http://localhost:8888/realms/tutorial-realm`), σύνδεση στη βάση `tutorial`.
* **Ασφάλεια & Endpoints:** Δημιουργία `SecurityConfig.java` (JWT authentication & CORS) και `UserController.java` με προστατευμένο endpoint `/api/me` που διαβάζει τα claims του χρήστη μέσω `@AuthenticationPrincipal Jwt jwt`.

#### Γ. Angular Frontend (`frontend/`)
* **Τεχνολογίες:** Angular 19/20, βιβλιοθήκη `keycloak-js`.
* **Εκκίνηση (`main.ts`):** Αρχικοποίηση του Keycloak με `login-required` πριν το `bootstrapApplication`.
* **Component (`app.ts` & `app.html`):** Κλήση του `/api/me` με `Authorization: Bearer <token>`, ενημέρωση reactive signal `name`, προσθήκη `CUSTOM_ELEMENTS_SCHEMA` και προβολή του `<eddie-connect-button>`.

---

### 4. Επιβεβαίωση Checkpoints (Day 5)

- [x] Αυτόματο redirect στο Keycloak και επιτυχές login με τον χρήστη `eddie`.
- [x] Ανάκτηση και εμφάνιση του ονόματος ("Hello, Eddie Eddington!") από το backend.
- [x] Επιτυχής φόρτωση και απόδοση του EDDIE Connect Web Component στο UI.
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών στο GitHub.

---

## Day 6 — User-Bound Connections (Συνδέσεις Δεδομένων ανά Χρήστη)

### 1. Τι πετύχαμε σήμερα (Checkpoints):
- Μετατρέψαμε τις ανώνυμες/στατικές συνδέσεις σε προσωποποιημένες (User-Bound): κάθε άδεια ενέργειας συσχετίζεται πλέον με το μοναδικό Keycloak User ID.
- Δημιουργήσαμε το πλήρες persistence layer στο Spring Boot (Entity, Repository, Service, Controller).
- Ενσωματώσαμε μηχανισμό πραγματικού χρόνου (Server-Sent Events streaming) μέσω του reactive `WebClient`.
- Επιβεβαιώσαμε end-to-end τη ροή: πάτημα κουμπιού -> καταγραφή στο EDDIE -> λήψη status message -> αποθήκευση στην PostgreSQL -> εμφάνιση της ενεργής σύνδεσης (`CREATED`) στο Angular UI.

---

### 2. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ Browser / Angular Frontend ] (port 4200)
       │
       │ 1. Ο χρήστης πατάει το κουμπί: <eddie-connect-button [attr.connection-id]="userId()">
       ▼
[ EDDIE Framework Service ] (port 8080/9090)
       │
       │ 2. Ολοκλήρωση ροής συγκατάθεσης (Consent Flow)
       │ 3. Εκπομπή Server-Sent Event (SSE): { connectionId: "userId", permissionId: "pm::...", status: "CREATED" }
       ▼
[ Spring Boot Backend ] (port 8082)
       │
       │ 4. EddieRestClient: Λήψη του SSE stream μέσω reactive WebClient
       │ 5. UserConnectionService: Επεξεργασία και mapping του μηνύματος
       │ 6. UserConnectionRepository: Αποθήκευση/ενημέρωση της οντότητας UserConnection
       ▼
[ PostgreSQL Database ] (port 5432 - DB: tutorial, Table: user_connection)
       │
       ▲ 7. HTTP GET /api/connections (με Bearer JWT Token)
       │
[ Angular Frontend ] -> Ανάκτηση και προβολή της λίστας συνδέσεων (@if / @for) με Status: CREATED!
```

---

### 3. Βασικές Έννοιες & Θεωρία (Java & Spring Boot)

* **User-Bound Connection:**
  * Η σύνδεση της ενεργειακής άδειας (permission) με τη μοναδική ταυτότητα του συνδεδεμένου χρήστη (`userId` από το Keycloak), αντί για στατικό/ανώνυμο αναγνωριστικό.
* **Server-Sent Events (SSE):**
  * Πρωτόκολλο μονόδρομης ροής δεδομένων (HTTP streaming με MIME type `text/event-stream`). Ο server διατηρεί τη σύνδεση ανοιχτή και προωθεί γεγονότα σε πραγματικό χρόνο χωρίς να απαιτείται συνεχές polling.
* **Reactive WebClient & Flux:**
  * Ο μη-μπλοκάρον (non-blocking) HTTP client του Spring WebFlux. Το `Flux` αντιπροσωπεύει μια ασύγχρονη ροή δεδομένων (0..N στοιχεία) που διαβάζει τα μηνύματα του EDDIE χωρίς να παγώνει threads.
* **Java Records (`ConnectionStatusMessage.java`):**
  * Ειδικός τύπος κλάσης για αμετάβλητα δεδομένα (Immutable Data Carriers / DTOs). Αντικαθιστά δεκάδες γραμμές κλασικού boilerplate κώδικα (getters, constructors, `equals`, `hashCode`, `toString`).
* **Entity & Spring Data JPA (`UserConnection.java` & `UserConnectionRepository.java`):**
  * `@Entity`: Αντιστοιχίζει την κλάση Java σε πίνακα PostgreSQL (`user_connection`).
  * `JpaRepository<UserConnection, String>`: Παράγει αυτόματα στο παρασκήνιο τα SQL queries.
  * Derived Query Method: Η δήλωση `findAllByUserId(String userId)` μεταφράζεται αυτόματα σε `SELECT * FROM user_connection WHERE user_id = ?`.
* **Service Layer & `@PostConstruct` (`UserConnectionService.java`):**
  * Διαχωρισμός επιχειρησιακής λογικής. Η μέθοδος με annotation `@PostConstruct` εκτελείται αυτόματα μία φορά κατά την εκκίνηση του backend και συνδέεται στη ροή μηνυμάτων του EDDIE.
* **Controller Security & Claims (`UserController.java`):**
  * Μέσω του `@AuthenticationPrincipal Jwt jwt`, το Spring Boot αντλεί απευθείας το Keycloak User ID (`jwt.getSubject()`), εξασφαλίζοντας ότι κάθε χρήστης έχει πρόσβαση αποκλειστικά στις δικές του συνδέσεις.

---

### 4. Τεχνικά Βήματα Υλοποίησης

#### Α. Backend (`backend/src/main/java/energy/eddie/tutorial/backend/`)
* **`UserConnection.java`:** JPA Entity με πεδία `id` (UUID), `userId`, `permissionId`, `dataNeedId`, `status`.
* **`UserConnectionRepository.java`:** Interface που επεκτείνει το `JpaRepository` με τις μεθόδους `findAllByUserId` και `findByPermissionId`.
* **`ConnectionStatusMessage.java`:** Java Record για τη μοντελοποίηση των εισερχόμενων μηνυμάτων SSE από το EDDIE.
* **`EddieRestClient.java`:** Reactive WebClient component που συνδέεται στο `http://localhost:9090/outbound-connectors/rest/agnostic/connection-status-messages`.
* **`UserConnectionService.java`:** Service που διαχειρίζεται τα μηνύματα, αποθηκεύει/ενημερώνει συνδέσεις στη βάση και παρέχει μέθοδο ανάκτησης ανά χρήστη.
* **`UserController.java`:** Εμπλουτισμός με το endpoint `GET /api/connections` που επιστρέφει τις συνδέσεις του συνδεδεμένου χρήστη.

#### Β. Frontend (`frontend/src/app/`)
* **`app.ts`:** Προσθήκη reactive signals (`userId`, `connections`) και συνάρτησης `updateConnections()` για αυτόματη ανάκτηση των συνδέσεων μετά το login.
* **`app.html`:** Δυναμική σύνδεση του κουμπιού EDDIE (`[attr.connection-id]="userId()"`) και προβολή της λίστας συνδέσεων με `@if` / `@for`.

---

### 5. Επιβεβαίωση Checkpoints (Day 6)
- [x] Το `<eddie-connect-button>` δέχεται δυναμικά το Keycloak User ID ως `connection-id`.
- [x] Επιτυχής εκτέλεση του consent flow στον Simulation connector του EDDIE.
- [x] Λήψη του Server-Sent Event από το backend και αποθήκευση της νέας εγγραφής στην PostgreSQL (`tutorial`).
- [x] Εμφάνιση της σύνδεσης στην οθόνη του χρήστη με έγκυρο `permissionId` και `Status: CREATED`.
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών της ημέρας στο GitHub.


---

## Day 7 — Persistence & Raw Data Exploration (Αποθήκευση & Ανάλυση Ενεργειακών Δεδομένων)

### 1. Τι πετύχαμε σήμερα (Checkpoints):
- Ενεργοποιήσαμε την εκπομπή ακατέργαστων ενεργειακών δεδομένων (Raw Data) από το EDDIE.
- Εξερευνήσαμε τη δομή των εισερχόμενων μηνυμάτων (κοινό περίβλημα metadata + ειδικό `rawPayload` ανά connector).
- Μοντελοποιήσαμε τα μηνύματα του Simulation connector και δημιουργήσαμε το persistence layer (`MeterReading`, `MeterReadingRepository`, `MeterReadingService`) για την αποθήκευση ωριαίων μετρήσεων στην PostgreSQL.
- Εκθέσαμε προστατευμένο REST endpoint (`GET /api/readings/latest`) και εμφανίσαμε την πιο πρόσφατη μέτρηση ανά σύνδεση στο Angular UI.

---

### 2. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ EDDIE Framework Service ] (port 8080/9090)
       │
       │ 1. Εκπομπή SSE: RawDataMessage (metadata + JSON rawPayload)
       ▼    στο /outbound-connectors/rest/agnostic/raw-data-messages
[ Spring Boot Backend ] (port 8082)
       │
       │ 2. EddieRestClient: Λήψη του SSE stream μέσω WebClient (Flux<RawDataMessage>)
       │ 3. MeterReadingService: Parsing του rawPayload (ObjectMapper -> SimulationMeterReading)
       │    & υπολογισμός timestamp κάθε μέτρησης (startDateTime + step * meteringInterval)
       │ 4. MeterReadingRepository: Μαζική αποθήκευση (saveAll)
       ▼
[ PostgreSQL Database ] (port 5432 - DB: tutorial, Table: meter_reading)
       │
       ▲ 5. HTTP GET /api/readings/latest (με Bearer JWT Token -> jwt.getSubject())
       │    Query: SELECT DISTINCT ON (permission_id) ... ORDER BY permission_id, timestamp DESC
       │
[ Angular Frontend ] (port 4200)
       └─► Ενημέρωση signal latestReadings (Map<permissionId, κείμενο>) & προβολή στο app.html
```

---

### 3. Βασικές Έννοιες & Θεωρία (EDDIE, Java & SQL)

* **Raw Data (`rawPayload` vs Metadata):**
  * Τα εισερχόμενα μηνύματα έχουν σταθερά **metadata** (`permissionId`, `connectionId`, `dataNeedId`, `dataSourceInformation`, `timestamp`) ανεξαρτήτως χώρας, ενώ το **`rawPayload`** περιέχει τη μορφή δεδομένων του εκάστοτε παρόχου/connector (π.χ. Simulation, Enedis, EDA). Σε επόμενο βήμα (Day 10) θα δούμε το τυποποιημένο CIM format.
* **ISO 8601 Duration (`Duration.parse`):**
  * Το διάστημα μεταξύ μετρήσεων (`meteringInterval`, π.χ. `PT1H` = 1 ώρα) μετατρέπεται σε Java `Duration` για τον υπολογισμό της ακριβούς ώρας (`Instant`) κάθε μέτρησης.
* **Σύνθετο Πρωτεύον Κλειδί (`@EmbeddedId` & `@Embeddable`):**
  * Στην οντότητα `MeterReading` χρησιμοποιούμε ως πρωτεύον κλειδί τον συνδυασμό `(permissionId, timestamp)` αντί για τυχαίο UUID. Έτσι αποφεύγονται διπλές εγγραφές για την ίδια ώρα και διατηρείται μικρότερο το μέγεθος κάθε γραμμής στη βάση.
* **`BigDecimal` & `Instant`:**
  * Το `BigDecimal` αποθηκεύει ποσότητες ενέργειας χωρίς σφάλματα στρογγυλοποίησης δεκαδικών, ενώ το `Instant` αποθηκεύει την ακριβή χρονική στιγμή σε UTC.
* **Jackson `ObjectMapper` (`tools.jackson.*` στο Spring Boot 4):**
  * Μετατρέπει το JSON string του `rawPayload` σε Java Record (`SimulationMeterReading`).
* **Native PostgreSQL Query (`@Query(..., nativeQuery = true)`):**
  * Η χρήση του `SELECT DISTINCT ON (permission_id)` με `ORDER BY permission_id, timestamp DESC` επιστρέφει αποδοτικά μόνο την πιο πρόσφατη μέτρηση για κάθε άδεια του χρήστη.

---

### 4. Τεχνικά Βήματα Υλοποίησης

#### Α. Υποδομή (`.env`)
* Προσθήκη `EDDIE_RAW_DATA_OUTPUT_ENABLED=true` και επανεκκίνηση του Docker stack (`docker compose down` / `docker compose up -d`).

#### Β. Backend (`backend/src/main/java/energy/eddie/tutorial/backend/`)
* **`RawDataMessage.java`:** Java Record DTO για το εξωτερικό μήνυμα SSE και τα `DataSourceInformation`.
* **`SimulationMeterReading.java`:** Java Record DTO για την αποσειριοποίηση του `rawPayload` του Simulation connector (`startDateTime`, `meteringInterval`, `measurements`).
* **`EddieRestClient.java`:** Προσθήκη της μεθόδου `rawDataMessages(Consumer<RawDataMessage>)` για σύνδεση SSE στο `/agnostic/raw-data-messages`.
* **`MeterReading.java`:** JPA Entity με `@EmbeddedId` record `Id(permissionId, timestamp)`, `userId`, `quantity` (`BigDecimal`) και public getters για απευθείας JSON serialization.
* **`MeterReadingRepository.java`:** Interface `JpaRepository<MeterReading, MeterReading.Id>` με native SQL μέθοδο `findLatestPerPermission(@Param("userId") String userId)`.
* **`MeterReadingService.java`:** `@PostConstruct` listener που επεξεργάζεται μηνύματα με `regionConnectorId == "sim"` και αποθηκεύει τις μετρήσεις με `saveAll()`, καθώς και μέθοδος `findLatestPerPermission(String userId)`.
* **`MeterReadingController.java`:** REST Controller με CORS (`http://localhost:4200`) και endpoint `GET /api/readings/latest` που αντλεί το `jwt.getSubject()`.

#### Γ. Frontend (`frontend/src/app/`)
* **`app.ts`:** Προσθήκη signal `latestReadings` (`Map<string, string>`) και ασύγχρονης μεθόδου `updateLatestReadings()` που καλεί το `/api/readings/latest` με Bearer JWT token.
* **`app.html`:** Προσθήκη εμφάνισης της τελευταίας μέτρησης κάτω από κάθε σύνδεση μέσω `latestReadings().get(connection.permissionId)`.

---

### 5. Επιβεβαίωση Checkpoints (Day 7)
- [x] Ενεργοποίηση `EDDIE_RAW_DATA_OUTPUT_ENABLED=true` και επαλήθευση raw data μέσω `curl.exe` στη θύρα 9090.
- [x] Αποθήκευση 24 ωριαίων μετρήσεων στον πίνακα `meter_reading` της PostgreSQL (`tutorial`).
- [x] Επιτυχής ανάκτηση της πιο πρόσφατης μέτρησης μέσω `GET /api/readings/latest` με έλεγχο ταυτότητας Keycloak JWT.
- [x] Προβολή της γραμμής `Latest reading on ...` κάτω από τη σύνδεση στο Angular UI (`http://localhost:4200`).
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών της ημέρας στο GitHub.

---

## Day 9 — Observability & Logging (Παρατηρησιμότητα, Καταγραφή & Ειδοποιήσεις)

*(Σημείωση: Το Day 8 δεν έχει δημοσιευτεί ακόμα στο επίσημο repository του EDDIE tutorial, επομένως η υλοποίηση συνεχίζει απευθείας με το Day 9 χωρίς καμία ασυμβατότητα.)*

### 1. Τι πετύχαμε σήμερα (Checkpoints):
- Προσθέσαμε το **Grafana LGTM stack** (`grafana/otel-lgtm`) στο Docker Compose για συλλογή και προβολή logs, metrics και traces.
- Ενεργοποιήσαμε το **OpenTelemetry SDK** και το **Structured Logging (ECS)** στο EDDIE μέσω του αρχείου `.env`.
- Επιβεβαιώσαμε τη ροή live logs της υπηρεσίας `EDDIE` μέσα από το **Grafana Drilldown (Loki)**.
- Προσθέσαμε το container **Mailpit** (`axllent/mailpit`) ως τοπικό SMTP mail server + web inbox (`http://localhost:8025`) για ασφαλή δοκιμή email ειδοποιήσεων χωρίς έκθεση προσωπικών credentials.
- Δημιουργήσαμε **Contact Point (`Mailpit Email`)** και **Alert Rule (`EDDIE Simulation Running`)** με LogQL query στο Loki, και επιβεβαιώσαμε την αυτόματη αποστολή alert email (`[FIRING:1] EDDIE Simulation Running Alerts`) κατά την εκτέλεση σεναρίου στον Simulation connector.

---

### 2. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ EDDIE Framework Service ] (port 8080/9090)
       │
       │ 1. Structured Logs (ECS), Metrics & Traces μέσω OTLP (HTTP/Protobuf)
       ▼    προς http://lgtm:4318
[ Grafana LGTM Container ] (port 3000)
       ├─► OpenTelemetry Collector (λήψη τηλεμετρίας στη θύρα 4318)
       ├─► Loki (Logs) / Mimir (Metrics) / Tempo (Traces)
       └─► Grafana UI & Alerting Engine (έλεγχος LogQL query κάθε 1m)
              │
              │ 2. Εντοπισμός log "Running scenario" -> Alert State: Firing
              │ 3. Αποστολή SMTP email προς mailpit:1025
              ▼
[ Mailpit Container ] (Web Inbox: port 8025, Internal SMTP: port 1025)
       └─► Προβολή του email alert: [FIRING:1] EDDIE Simulation Running Alerts
```

---

### 3. Βασικές Έννοιες & Θεωρία (Observability, OpenTelemetry & Alerting)

* **Observability (Παρατηρησιμότητα):**
  * Οι 3 πυλώνες παρακολούθησης ενός κατανεμημένου συστήματος: **Logs** (καταγραφές συμβάντων), **Metrics** (αριθμητικές μετρήσεις απόδοσης) και **Traces** (ιχνηλάτηση της διαδρομής ενός αιτήματος).
* **OpenTelemetry (OTel) & OTLP:**
  * Ανοιχτό πρότυπο συλλογής και μεταφοράς τηλεμετρίας ανεξάρτητο από εργαλείο/πάροχο. Το EDDIE εξάγει δεδομένα μέσω **OTLP (`http/protobuf`)** στη θύρα `4318` του Collector.
* **Grafana LGTM Stack:**
  * Ενιαίο Docker image (`grafana/otel-lgtm`) που περιλαμβάνει προ-ρυθμισμένα: **O**penTelemetry Collector, **L**oki (Logs), **G**rafana (UI & Alerting), **T**empo (Traces) και **M**imir (Metrics).
* **Structured Logging — ECS (Elastic Common Schema):**
  * Καταγραφή logs σε τυποποιημένη δομή JSON αντί για απλό κείμενο (`LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs`), επιτρέποντας γρήγορη αναζήτηση και φιλτράρισμα βάσει πεδίων στο Loki.
* **Alert Rule, Contact Point & LogQL:**
  * **Contact Point:** Ο προορισμός ειδοποίησης (π.χ. Email μέσω SMTP).
  * **Alert Rule:** Ο κανόνας περιοδικού ελέγχου (Evaluation Interval `1m`, Pending period `0s`). Επειδή το Grafana Alerting αξιολογεί αριθμητικές τιμές, το **LogQL** query ``count(rate({service_name="EDDIE"} |= `Running scenario` [$__auto]))`` (Type: `Range`) μετατρέπει την εμφάνιση του log σε αριθμό και ενεργοποιεί το alert όταν είναι `> 0`.
* **Mailpit (Τοπικός SMTP Testing Server):**
  * Ελαφρύς SMTP server (`mailpit:1025`) με web inbox (`http://localhost:8025`) που επιτρέπει την πλήρη δοκιμή email alerts σε τοπικό/dev περιβάλλον χωρίς προσωπικό Gmail App Password και χωρίς κίνδυνο διαρροής κωδικών στο Git.

---

### 4. Τεχνικά Βήματα Υλοποίησης

#### Α. Υποδομή Docker (`docker-compose.yml`)
* **`mailpit`:** Προσθήκη υπηρεσίας `axllent/mailpit:latest` με έκθεση της θύρας `8025:8025` (Web Inbox) και εσωτερική SMTP θύρα `1025`.
* **`lgtm`:** Προσθήκη υπηρεσίας `grafana/otel-lgtm:latest` στη θύρα `3000:3000` με μεταβλητές SMTP (`GF_SMTP_ENABLED`, `GF_SMTP_HOST: "mailpit:1025"`, `GF_SMTP_FROM_ADDRESS`, `GF_SMTP_FROM_NAME`, `GF_SMTP_SKIP_VERIFY`).

#### Β. Ρυθμίσεις EDDIE (`.env`)
* Ενεργοποίηση OpenTelemetry & ECS logging:
  * `OTEL_SDK_DISABLED=false`
  * `OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT=dev`
  * `OTEL_RESOURCE_ATTRIBUTES_SERVICE_NAME=EDDIE`
  * `OTEL_RESOURCE_ATTRIBUTES_SERVICE_NAMESPACE=eddie.energy`
  * `OTEL_EXPORTER_OTLP_ENDPOINT=http://lgtm:4318`
  * `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`
  * `LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs`

#### Γ. Παραμετροποίηση Grafana (`http://localhost:3000`)
* **Contact Point:** Δημιουργία `Mailpit Email` (Integration: `Email`, Address: `admin@eddie-tutorial.local`) και επαλήθευση με test notification.
* **Alert Rule:** Δημιουργία `EDDIE Simulation Running` στο folder `Alerts` με Loki Range query ``count(rate({service_name="EDDIE"} |= `Running scenario` [$__auto]))``, συνθήκη `WHEN Last OF QUERY IS ABOVE 0`, Evaluation Group `Every Minute` (`1m`), Pending period `0s` και Contact Point `Mailpit Email`.

---

### 5. Επιβεβαίωση Checkpoints (Day 9)
- [x] Εκκίνηση του Grafana LGTM stack (`http://localhost:3000`) και του Mailpit (`http://localhost:8025`).
- [x] Ενεργοποίηση OpenTelemetry & ECS structured logging στο EDDIE και προβολή live logs στο Grafana Drilldown.
- [x] Δημιουργία Contact Point (`Mailpit Email`) και custom Alert Rule (`EDDIE Simulation Running`) στο Grafana.
- [x] Πυροδότηση του alert μέσω `Run Scenario` στον Simulation connector (`http://localhost:8080/demo`) και επιτυχής λήψη του email `[FIRING:1] EDDIE Simulation Running Alerts` στο Mailpit.
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών της ημέρας στο GitHub.

---

## Day 10 — Client Libraries & Versioning (Επίσημη Βιβλιοθήκη CIM & Ενιαία Μορφή Δεδομένων)

### 1. Τι πετύχαμε σήμερα (Checkpoints):
- Προσθέσαμε την επίσημη βιβλιοθήκη του EDDIE (**`energy.eddie:cim:3.8.0`**) στο `build.gradle` του Spring Boot backend.
- Αντικαταστήσαμε το raw data stream (`/agnostic/raw-data-messages`) στο `EddieRestClient` με το τυποποιημένο **CIM v1.04** stream (`/cim_1_04/validated-historical-data-md`) χρησιμοποιώντας το μοντέλο `VHDEnvelope`.
- Ενημερώσαμε το `MeterReadingService` ώστε να επεξεργάζεται την τυποποιημένη ιεραρχία CIM (`MarketDocument → TimeSeries → Periods → Points`) χωρίς custom JSON parsing (`ObjectMapper`) και χωρίς εξάρτηση από τον Simulation connector (`regionConnectorId == "sim"`).
- Διαγράψαμε τα παλιά raw DTOs (`RawDataMessage.java`, `SimulationMeterReading.java`) και επιβεβαιώσαμε end-to-end την αποθήκευση και εμφάνιση νέας μέτρησης (`Status: FULFILLED`) στο Angular UI.

---

### 2. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ EDDIE Framework Service ] (port 8080/9090)
       │
       │ 1. Εκπομπή SSE: VHDEnvelope (τυποποιημένο CIM v1.04)
       ▼    στο /outbound-connectors/rest/cim_1_04/validated-historical-data-md
[ Spring Boot Backend ] (port 8082 + library energy.eddie:cim:3.8.0)
       │
       │ 2. EddieRestClient.validatedHistoricalData(): Flux<VHDEnvelope>
       │ 3. MeterReadingService.handleValidatedHistoricalData():
       │    - Metadata header -> connectionId (userId), permissionId
       │    - MarketDocument -> TimeSeries -> Periods (start, resolution) -> Points (position, quantity)
       │    - timestamp = start + duration * (position - 1)
       │ 4. MeterReadingRepository.saveAll(meterReadings)
       ▼
[ PostgreSQL Database ] (port 5432 - DB: tutorial, Table: meter_reading)
       │
       ▲ 5. HTTP GET /api/readings/latest (Bearer JWT)
       │
[ Angular Frontend ] (port 4200) -> Προβολή σύνδεσης (FULFILLED) & τελευταίας μέτρησης (Wh)
```

---

### 3. Βασικές Έννοιες & Θεωρία (CIM, Client Libraries & Versioning)

* **Raw Data vs CIM (Common Information Model):**
  * Με τα **Raw Data** (Day 7), κάθε χώρα/πάροχος έχει διαφορετική δομή payload, οπότε απαιτείται ξεχωριστό DTO και parser ανά region connector.
  * Με το **CIM**, το EDDIE μεταφράζει όλα τα εθνικά δεδομένα σε **ένα ενιαίο ευρωπαϊκό πρότυπο** (`VHDEnvelope`). Έτσι ο ίδιος ακριβώς κώδικας backend λειτουργεί για οποιαδήποτε χώρα/connector.
* **EDDIE Client Library (`energy.eddie:cim`):**
  * Επίσημο πακέτο Maven/Gradle που παρέχει έτοιμες Java κλάσεις για όλα τα υποστηριζόμενα CIM και agnostic μηνύματα του EDDIE, μειώνοντας τον custom κώδικα και τα σφάλματα deserialization.
* **Ανεξάρτητο Versioning (Semantic Versioning):**
  * Οι εκδόσεις του CIM είναι ανεξάρτητες από την έκδοση του EDDIE framework. Η έκδοση στο Java package (`energy.eddie.cim.v1_04.vhd.VHDEnvelope`) πρέπει να **ταιριάζει ακριβώς** με την έκδοση του REST/SSE endpoint (`/cim_1_04/validated-historical-data-md`).
* **Ιεραρχία Εγγράφου `VHDEnvelope` (Validated Historical Data):**
  * **Header Metadata:** `connectionId` (Keycloak User ID) & `permissionId`.
  * **`TimeSeries` → `Period`:** Περιέχει ώρα έναρξης (`start`) και ανάλυση/διάστημα (`resolution`, π.χ. `PT15M` ή `PT1H`).
  * **`Point`:** Περιέχει τη θέση (`position`, ξεκινώντας από 1) και την ποσότητα ενέργειας (`quantity` ως `BigDecimal`). Το ακριβές timestamp προκύπτει από `start + duration * (position - 1)`.

---

### 4. Τεχνικά Βήματα Υλοποίησης

#### Α. Dependencies (`backend/build.gradle`)
* Προσθήκη της επίσημης βιβλιοθήκης CIM:
  * `implementation 'energy.eddie:cim:3.8.0'`

#### Β. Backend (`backend/src/main/java/energy/eddie/tutorial/backend/`)
* **`EddieRestClient.java`:** Αντικατάσταση της `rawDataMessages(...)` με τη `validatedHistoricalData(Consumer<VHDEnvelope> consumer)` στο endpoint `/cim_1_04/validated-historical-data-md`.
* **`MeterReadingService.java`:** Αφαίρεση του `ObjectMapper` και του φίλτρου `regionConnectorId == "sim"`. Προσθήκη της μεθόδου `handleValidatedHistoricalData(VHDEnvelope message)` που διατρέχει `TimeSeries → Periods → Points` και αποθηκεύει μαζικά μέσω `repository.saveAll(...)`.
* **Καθαρισμός (Cleanup):** Διαγραφή των παρωχημένων DTO αρχείων `RawDataMessage.java` και `SimulationMeterReading.java`.

---

### 5. Επιβεβαίωση Checkpoints (Day 10)
- [x] Προσθήκη `energy.eddie:cim:3.8.0` στο `build.gradle` και επιτυχές build/εκκίνηση του Spring Boot 4 backend (`./gradlew bootRun`).
- [x] Μετάβαση από Raw Data σε τυποποιημένο CIM v1.04 (`VHDEnvelope`) στα `EddieRestClient` και `MeterReadingService`.
- [x] Διαγραφή των παλιών αρχείων `RawDataMessage.java` και `SimulationMeterReading.java`.
- [x] Εκτέλεση νέας ροής στον Simulation connector και επιβεβαίωση εμφάνισης της νέας σύνδεσης (`FULFILLED`) και της μέτρησης (`Latest reading on ...`) στο Angular UI χωρίς σφάλματα.
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών της ημέρας στο GitHub.

---

## Day 12 — Time-Series Visualization (Οπτικοποίηση Χρονοσειρών Κατανάλωσης με ApexCharts)

### 1. Τι πετύχαμε σήμερα (Checkpoints):
- Προσθέσαμε native PostgreSQL aggregation query (`findByUserId`) στο `MeterReadingRepository` που φιλτράρει, ομαδοποιεί ανά χρονικό διάστημα (`date_bin`) και επιστρέφει έτοιμο JSON (`jsonb`) για το γράφημα.
- Εκθέσαμε το νέο REST endpoint `GET /api/readings` μέσω των `MeterReadingService` και `MeterReadingController` με παραμέτρους `from`, `to` και `interval`.
- Εγκαταστήσαμε τις βιβλιοθήκες `apexcharts` και `ng-apexcharts` στο Angular frontend.
- Δημιουργήσαμε το νέο standalone component `Chart` (`chart.ts` & `chart.html`) με φίλτρα **From**, **To**, **Interval**, zoom στον άξονα X, αυτόματη ανανέωση κάθε 10 δευτερόλεπτα και **Angular Signals** για άμεση ενημέρωση στο Angular 22.
- Ενσωματώσαμε το `<app-chart />` στην κεντρική σελίδα (`app.ts` & `app.html`) και επιβεβαιώσαμε τη ζωντανή λειτουργία στον browser.

---

### 2. Αρχιτεκτονική Επισκόπηση & Ροή Δεδομένων

```text
[ Angular Frontend ] (port 4200 - Component: <app-chart />)
       │  - Φίλτρα: From, To, Interval (5s / 1m / 15m / 1h / 1d)
       │  - Auto-refresh κάθε 10" + κλήση σε κάθε αλλαγή φίλτρου
       │
       │ 1. HTTP GET /api/readings?from=...&to=...&interval=... (Bearer JWT)
       ▼
[ Spring Boot Backend ] (port 8082)
       │  - MeterReadingController.readings(): εξάγει userId από JWT & παραμέτρους URL
       │  - MeterReadingService.findByUserId(): προωθεί στο Repository
       │  - MeterReadingRepository.findByUserId(): Native SQL query
       ▼
[ PostgreSQL Database ] (port 5432 - DB: tutorial, Table: meter_reading)
       │  - CTEs: filtered -> bucketed (date_bin) -> aggregated (SUM) -> grouped (jsonb)
       │  - Επιστρέφει έτοιμο JSON String: [{"name": "<permissionId>", "data": [[ts, total], ...]}]
       ▼
[ Angular Frontend (<apx-chart />) ]
       └─▶ Ενημέρωση signal series() -> σχεδίαση γραμμικού γραφήματος (Wh) με zoom & tooltips
```

---

### 3. Βασικές Έννοιες & Θεωρία

* **Aggregation στη Βάση vs στον Browser:**
  * Αντί να μεταφέρονται όλες οι ακατέργαστες εγγραφές από την PostgreSQL στο Angular και να ομαδοποιούνται στον browser, η ομαδοποίηση γίνεται απευθείας στην PostgreSQL με `date_bin(...)` και `SUM(quantity)`. Έτσι μειώνεται ο όγκος δεδομένων δικτύου και το frontend λαμβάνει έτοιμο JSON σε ένα μόνο αίτημα.
* **PostgreSQL `date_bin` & `jsonb`:**
  * Η συνάρτηση `date_bin` ομαδοποιεί timestamps σε σταθερά χρονικά διαστήματα (`5 seconds`, `1 minute`, `15 minutes`, `1 hour`, `1 day`).
  * Οι `jsonb_build_object` / `jsonb_agg` / `COALESCE(..., '[]'::jsonb)` συνθέτουν το JSON ακριβώς στη δομή series που απαιτεί το ApexCharts.
* **`produces = MediaType.APPLICATION_JSON_VALUE`:**
  * Επειδή ο Controller επιστρέφει `String` (που περιέχει ήδη έτοιμο JSON από τη βάση), αυτή η ρύθμιση ορίζει το HTTP header `Content-Type: application/json` ώστε το frontend να το διαβάσει σωστά με `response.json()`.
* **ApexCharts & `ng-apexcharts`:**
  * Το `apexcharts` σχεδιάζει διαδραστικά γραφήματα (άξονες ημερομηνίας/Wh, zoom, tooltips), ενώ το `ng-apexcharts` παρέχει το Angular component `<apx-chart />`.
* **Angular 22 Zoneless & Signals (`signal`):**
  * Στο Angular 22 (χωρίς `zone.js`), οι απλές μεταβλητές δεν προκαλούν αυτόματη επανασχεδίαση της οθόνης μετά από ασύγχρονα `fetch` ή `setInterval`. Μετατρέποντας τα `loading`, `error` και `series` σε `signal(...)`, η οθόνη ενημερώνεται άμεσα σε κάθε αλλαγή φίλτρου και σε κάθε αυτόματη ανανέωση.

---

### 4. Τεχνικά Βήματα Υλοποίησης

#### Α. Backend (`backend/src/main/java/energy/eddie/tutorial/backend/`)
* **`MeterReadingRepository.java`:** Προσθήκη της `findByUserId(userId, from, to, interval)` με native PostgreSQL query (`WITH filtered, bucketed, aggregated, grouped`) που επιστρέφει JSON `String`.
* **`MeterReadingService.java`:** Προσθήκη της `findByUserId(String userId, Instant from, Instant to, String interval)` που καλεί το repository.
* **`MeterReadingController.java`:** Προσθήκη του endpoint `@GetMapping(value = "/api/readings", produces = MediaType.APPLICATION_JSON_VALUE)` με `@AuthenticationPrincipal Jwt jwt` και `@RequestParam` (`from`, `to` με `@DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)`, `interval` με προεπιλογή `"1 hour"`).

#### Β. Frontend (`frontend/`)
* **Dependencies (`package.json`):** Εγκατάσταση με `npm install apexcharts ng-apexcharts`.
* **`src/app/chart.ts`:** Δημιουργία standalone component `Chart` (`selector: 'app-chart'`) με ρυθμίσεις ApexCharts (`line`, zoom στον άξονα X, `datetime`, `Wh`, tooltips), signals `loading`, `error`, `series`, αρχικό διάστημα 7 ημερών (`ngOnInit`), αυτόματη ανανέωση ανά 10 δευτερόλεπτα (`setInterval`) και `loadReadings()`.
* **`src/app/chart.html`:** Προσθήκη ελέγχων **From**, **To** (`datetime-local`) και **Interval** (`<select>`) με `[(ngModel)]` και `(change)="loadReadings()"`, μηνυμάτων φόρτωσης/σφάλματος και του `<apx-chart />`.
* **`src/app/app.ts` & `src/app/app.html`:** Εισαγωγή του `Chart` στα `imports` του `App` και προσθήκη του `<app-chart />` στην κορυφή της σελίδας.

---

### 5. Επιβεβαίωση Checkpoints (Day 12)
- [x] Το Backend επιστρέφει συγκεντρωτικές μετρήσεις έτοιμες για γράφημα σε ένα αίτημα (`GET /api/readings`).
- [x] Το Frontend εμφανίζει καμπύλες κατανάλωσης ανά άδεια (`permissionId`) με ApexCharts.
- [x] Ο χρήστης μπορεί να αλλάζει **From**, **To** και **Interval** με άμεση ανανέωση του γραφήματος χωρίς manual refresh.
- [x] Το γράφημα υποστηρίζει zoom και αυτόματη ανανέωση κάθε 10 δευτερόλεπτα.
- [x] Version Control: Αποθήκευση και συγχρονισμός όλων των αλλαγών της ημέρας στο GitHub.