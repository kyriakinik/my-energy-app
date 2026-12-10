import { Component, OnInit, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { keycloak } from '../main';
import { Chart } from './chart';

@Component({
    selector: 'app-root',
    standalone: true,
    // Δηλώνουμε το Chart component για να μπορούμε να χρησιμοποιήσουμε το <app-chart /> στο app.html
    imports: [Chart],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App implements OnInit {
    // Signals για τη διαχείριση της κατάστασης (State)
    name = signal('stranger');
    userId = signal('');
    connections = signal<{ id: string; permissionId: string; status: string }[]>([]);
    // Νέο signal: Map που συνδέει κάθε permissionId (κλειδί) με το κείμενο της τελευταίας μέτρησης (τιμή)
    latestReadings = signal<Map<string, string>>(new Map());

    ngOnInit() {
        // 1. Καλούμε το /api/me για να πάρουμε όνομα και User ID
        fetch('http://localhost:8082/api/me', {
            headers: {
                Authorization: `Bearer ${keycloak.token}`,
            },
        })
            .then((response) => response.json())
            .then((data) => {
                this.name.set(data.name);
                this.userId.set(data.id);

                // 2. Μόλις πάρουμε τα στοιχεία, φορτώνουμε τις υπάρχουσες συνδέσεις
                void this.updateConnections();
                // 3. Φορτώνουμε την τελευταία μέτρηση για κάθε σύνδεση
                void this.updateLatestReadings();
            })
            .catch((err) => console.error(err));
    }

    // Φέρνει τις συνδέσεις του χρήστη από το Backend
    async updateConnections() {
        const response = await fetch('http://localhost:8082/api/connections', {
            headers: {
                Authorization: `Bearer ${keycloak.token}`,
            },
        });

        const data = await response.json();

        // Ενημερώνουμε το reactive signal των συνδέσεων
        this.connections.set(data);
    }   

     // Φέρνει την πιο πρόσφατη μέτρηση ανά σύνδεση από το Backend
    async updateLatestReadings() {
        // Καλούμε το νέο endpoint προσθέτοντας το JWT token στο header Authorization
        const response = await fetch('http://localhost:8082/api/readings/latest', {
            headers: {
                Authorization: `Bearer ${keycloak.token}`,
            },
        });

        // Μετατρέπουμε την απάντηση από JSON σε πίνακα αντικειμένων
        const readings = await response.json();
        // Δημιουργούμε ένα προσωρινό Map για να ομαδοποιήσουμε το κείμενο ανά permissionId
        const mapped = new Map<string, string>();

        // Για κάθε μέτρηση, εξάγουμε permissionId, quantity, timestamp και φτιάχνουμε το κείμενο εμφάνισης
        for (const { permissionId, quantity, timestamp } of readings) {
            mapped.set(
                permissionId,
                `Latest reading on ${new Date(timestamp).toLocaleString()}: ${quantity} Wh`,
            );
        }

        // Ενημερώνουμε το reactive signal ώστε να ανανεωθεί αυτόματα η οθόνη (app.html)
        this.latestReadings.set(mapped);
    }
}