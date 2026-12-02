# Java & Spring Boot Cheat Sheet (Οδηγός για το Project)

Σύντομος οδηγός αναφοράς για τις έννοιες Java και Spring Boot που χρησιμοποιούνται στο backend του project (`backend/src/main/java/energy/eddie/tutorial/backend/`).

---

## 1. Η σταθερή δομή κάθε αρχείου `.java`
Κάθε αρχείο Java έχει πάντα 3 μέρη με την εξής σειρά:
1. **`package ...;`** — Δηλώνει τον φάκελο/namespace όπου ανήκει το αρχείο (`energy.eddie.tutorial.backend`). Το Spring Boot σαρώνει αυτό το package για να βρει τις κλάσεις της εφαρμογής.
2. **`import ...;`** — Δηλώνει ποιες έτοιμες κλάσεις της Java ή βιβλιοθηκών χρησιμοποιούμε (π.χ. `java.util.List`, `java.time.Instant`). Τα tutorials συχνά τα παραλείπουν για συντομία, αλλά χωρίς αυτά ο κώδικας δεν μεταγλωττίζεται (το VS Code τα προσθέτει και αυτόματα με `Ctrl + .`).
3. **Ορισμός κλάσης ή record** — Πρέπει να έχει το **ίδιο ακριβώς όνομα** με το όνομα του αρχείου (π.χ. αρχείο `MeterReading.java` -> `class MeterReading`).

---

## 2. `public` vs Package-Private (Ορατότητα)
Η λέξη πριν από το `class` ή `record` ορίζει ποιος μπορεί να δει το αρχείο:
* **`public class / record`:** Ορατό **από παντού** σε όλο το project (ακόμα και από άλλα packages). Χρησιμοποιείται κυρίως σε DTOs και Clients.
* **Χωρίς `public` (package-private, π.χ. `class MeterReading`):** Ορατό **μόνο** από αρχεία που βρίσκονται στον ίδιο φάκελο/package. Χρησιμοποιείται συχνά σε entities, repositories, services και controllers για να μην εκτίθενται άσκοπα έξω από το πακέτο τους.

---

## 3. `record` vs `class`
* **`record`** (π.χ. `RawDataMessage`, `SimulationMeterReading`): Αμετάβλητη (immutable) δομή μόνο για **μεταφορά δεδομένων** (DTOs / JSON). Δεν επιτρέπει αλλαγές μετά τη δημιουργία και η Java παράγει αυτόματα constructor και μεθόδους ανάγνωσης.
* **`class`** (π.χ. `MeterReading`, `EddieRestClient`): Κανονική κλάση όταν τα δεδομένα χρειάζεται να αλλάζουν (οντότητες βάσης) ή όταν η κλάση περιέχει μεθόδους λογικής.

---

## 4. Constructor & `this`
* **Constructor:** Η μέθοδος με το **ίδιο όνομα με την κλάση**, η οποία εκτελείται όταν δημιουργούμε νέο αντικείμενο (`new MeterReading(...)`).
* **`this.userId = userId;`**: Το `this.userId` αναφέρεται στο πεδίο της ίδιας της κλάσης, ενώ το `userId` δεξιά είναι η παράμετρος που δόθηκε στον constructor.
* **Κενός Constructor (`protected MeterReading() {}`):** Απαιτείται υποχρεωτικά από το JPA/Hibernate για να μπορεί να δημιουργεί αντικείμενα όταν διαβάζει γραμμές από τη βάση δεδομένων.

---

## 5. Private πεδία & Getters / Setters
* Τα πεδία μιας κλάσης δηλώνονται `private` για προστασία.
* Οι μέθοδοι **`get...()`** (Getters) επιτρέπουν σε άλλες κλάσεις — και στον μετατροπέα JSON (Jackson) του Spring — να διαβάζουν τις τιμές.
* Οι μέθοδοι **`set...()`** (Setters) επιτρέπουν την τροποποίηση μιας τιμής (π.χ. `setStatus(...)`).

---

## 6. Generics (`< ... >`)
Οι γωνιακές αγκύλες δηλώνουν **τι τύπο αντικειμένων** διαχειρίζεται μια δομή:
* `List<MeterReading>`: Λίστα που δέχεται μόνο αντικείμενα `MeterReading`.
* `Optional<UserConnection>`: Κουτί που μπορεί να περιέχει 1 `UserConnection` ή να είναι άδειο (αντί για `null`).
* `JpaRepository<MeterReading, MeterReading.Id>`: Repository για τον πίνακα `MeterReading`, του οποίου το πρωτεύον κλειδί έχει τύπο `MeterReading.Id`.

---

## 7. `interface` (Διεπαφή) & Spring Data JPA
* Το `interface` δηλώνει **τι** μέθοδοι υπάρχουν (όνομα, παράμετροι, τύπος επιστροφής) **χωρίς** να γράφει τον κώδικα υλοποίησης `{ ... }`.
* Στα `Repository` interfaces (που επεκτείνουν το `JpaRepository`), το Spring Data JPA διαβάζει τις δηλώσεις των μεθόδων και παράγει αυτόματα την υλοποίηση και τα SQL queries κατά την εκκίνηση.

---

## 8. Dependency Injection (μέσω Constructor)
Όταν μια κλάση (π.χ. `Service` ή `Controller`) χρειάζεται ένα άλλο component (π.χ. `Repository`), **δεν** γράφουμε `new Repository()`. Το ζητάμε ως παράμετρο στον constructor και το Spring δημιουργεί και συνδέει τα αντικείμενα αυτόματα.

---

## 9. Annotations (`@...`) & Lambda (`->`)
* **Annotations (`@...`):** Ετικέτες που δίνουν οδηγίες στο Spring / JPA:
  * `@Entity`: Αντιστοιχίζει την κλάση σε πίνακα της βάσης δεδομένων.
  * `@EmbeddedId` / `@Embeddable`: Ορίζει σύνθετο πρωτεύον κλειδί από πολλές στήλες.
  * `@Service`: Κλάση επιχειρησιακής λογικής.
  * `@RestController`: Κλάση που εκθέτει HTTP endpoints (REST API).
  * `@PostConstruct`: Εκτελεί τη μέθοδο αυτόματα 1 φορά μόλις ξεκινήσει το backend.
  * `@GetMapping("/api/...")`: Συνδέει ένα HTTP GET request με τη συγκεκριμένη μέθοδο.
  * `@AuthenticationPrincipal Jwt jwt`: Διαβάζει τα στοιχεία του συνδεδεμένου χρήστη από το Keycloak JWT token.
* **Lambda (`message -> { ... }`):** Ανώνυμη συνάρτηση που δίνεται ως όρισμα. Σημαίνει: *«όταν έρθει ένα `message`, εκτέλεσε τον κώδικα μέσα στα άγκιστρα»*.

---

## 10. Reactive `Flux<T>` vs `List<T>`
* **`List<T>`:** Περιέχει όλα τα στοιχεία **ήδη έτοιμα** στη μνήμη την ίδια στιγμή.
* **`Flux<T>`** (Project Reactor / Spring WebClient): Αναπαριστά μια **ασύγχρονη ροή από 0 έως N στοιχεία** που φτάνουν σταδιακά στον χρόνο (π.χ. Server-Sent Events από το EDDIE).
  * Είναι **μη-μπλοκάρον (non-blocking)**: το backend δεν παγώνει περιμένοντας να κλείσει η σύνδεση.
  * `.bodyToFlux(...)` ορίζει τη ροή, ενώ `.subscribe(consumer)` ανοίγει τη σύνδεση και τρέχει τον κώδικα κάθε φορά που φτάνει νέο μήνυμα.
* **`Mono<T>`:** Το αντίστοιχο για **0 ή 1** στοιχείο.