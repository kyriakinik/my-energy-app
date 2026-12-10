import { Component, OnInit, signal } from '@angular/core';
import { keycloak } from '../main';
import { FormsModule } from '@angular/forms';
import { ApexChart, ApexXAxis, NgApexchartsModule } from 'ng-apexcharts';

// Ορίζει το component <app-chart> με υποστήριξη φορμών (FormsModule) και ApexCharts
@Component({
    selector: 'app-chart',
    standalone: true,
    imports: [FormsModule, NgApexchartsModule],
    templateUrl: './chart.html',
})
export class Chart implements OnInit {
    // Κατάσταση του component (signals για αυτόματη ανανέωση στο Angular 22, και επιλογές φίλτρων)
    loading = signal(true);
    error = signal('');
    series = signal<any[]>([]);
    from = '';
    to = '';
    interval = '1 hour';

    // Βασικές ρυθμίσεις γραφήματος: γραμμικό (line), ύψος 350px, zoom στον άξονα X, χωρίς animations
    chart: ApexChart = {
        type: 'line',
        height: 350,
        zoom: {
            type: 'x',
            enabled: true,
            autoScaleYaxis: true,
        },
        animations: {
            enabled: false,
        },
    };

    // Ο άξονας X εμφανίζει ημερομηνίες/ώρες
    xaxis: ApexXAxis = {
        type: 'datetime',
    };

    // Ο άξονας Y δείχνει τη μονάδα μέτρησης (Wh)
    yaxis = {
        title: {
            text: 'Wh',
        },
    };

    // Μορφή του tooltip (το πλαίσιο που εμφανίζεται όταν περνάς το ποντίκι πάνω από ένα σημείο)
    tooltip: any = {
        x: {
            format: 'dd MMM yyyy HH:mm',
        },
        y: {
            formatter(value: number) {
                return `${value} Wh`;
            },
        },
    };

    // Μήνυμα που εμφανίζεται μέσα στο γράφημα αν δεν υπάρχουν δεδομένα
    noData = {
        text: 'No consumption data found.',
    };

    // Εκτελείται μόλις ανοίξει το component: ορίζει διάστημα 7 ημερών, φορτώνει δεδομένα και ανανεώνει κάθε 10"
    ngOnInit() {
        const to = new Date();
        const from = new Date(to);

        from.setDate(from.getDate() - 7);

        // Κρατάμε τη μορφή YYYY-MM-DDTHH:mm που απαιτεί το <input type="datetime-local">
        this.from = from.toISOString().slice(0, 16);
        this.to = to.toISOString().slice(0, 16);

        void this.loadReadings();

        globalThis.setInterval(() => this.loadReadings(), 10000);
    }

    // Καλεί το Backend (/api/readings) με τα επιλεγμένα φίλτρα και ενημερώνει τις σειρές του γραφήματος
    async loadReadings() {
        this.error.set('');

        // Φτιάχνει τις παραμέτρους του URL (from, to, interval)
        const params = new URLSearchParams({
            from: new Date(this.from).toISOString(),
            to: new Date(this.to).toISOString(),
            interval: this.interval,
        });

        try {
            // Στέλνει το αίτημα στο Backend με το JWT token του Keycloak
            const response = await fetch(`http://localhost:8082/api/readings?${params}`, {
                headers: {
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });

            if (!response.ok) {
                throw new Error(`Readings request failed with status ${response.status}`);
            }

            // Αποθηκεύει το JSON αποτέλεσμα ώστε να το σχεδιάσει το ApexCharts
            this.series.set(await response.json());
        } catch (err) {
            console.error(err);
            this.error.set('Unable to load readings right now.');
        } finally {
            this.loading.set(false);
        }
    }
}