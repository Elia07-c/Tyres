import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { PetService } from './api/services/PetService'; 

export interface Movimento {
  data: string;
  tipo: 'INGRESSO' | 'USCITA' | 'SPOSTAMENTO';
  operatore: string;
  note: string;
}

export interface Pneumatico {
  id?: number;
  brand: string;
  model: string;
  misura: string;
  loadSpeed: string;
  season: 'EST' | 'INV' | 'ALL';
  dot: string;
  mm: number;
  status: 'NUOVE' | 'USATE' | 'USATE BYD' | 'NUOVE BYD';
  qta: number;
  ubicazione: string;
  note?: string;
  name?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  listaPneumatici: Pneumatico[] = [];
  testoRicerca: string = '';
  stagioneSelezionata: 'ALL' | 'EST' | 'INV' = 'ALL';
  mostraForm: boolean = false;
  inModifica: boolean = false;
  nuovoPneumatico: Pneumatico = this.inizializzaNuovoPneumatico();
  messaggioFeedback: { testo: string; tipo: 'success' | 'danger' | 'warning' } | null = null;

  // Stato per il dettaglio del treno di gomme
  mostraDettaglio: boolean = false;
  pneumaticoSelezionato: Pneumatico | null = null;
  movimentiPneumatico: Movimento[] = [];

  constructor(private petService: PetService) {}

  ngOnInit() {
    this.caricaDati();
  }

  caricaDati() {
    this.petService.findPetsByStatus(['available', 'pending', 'sold'] as any).subscribe({
      next: (data: any[]) => {
        const salvati = localStorage.getItem('pneumatici_locali');
        let locali: Pneumatico[] = salvati ? JSON.parse(salvati) : [];
        
        const remoti: Pneumatico[] = data.map((item: any, index: number) => ({
          id: item.id || (index + 100),
          brand: item.brand || (index % 3 === 0 ? 'Michelin' : index % 3 === 1 ? 'Continental' : 'Pirelli'),
          model: item.model || (index % 3 === 0 ? 'Pilot Sport EV' : index % 3 === 1 ? 'Eco Contact 6' : 'P-Zero'),
          misura: item.misura || (index % 3 === 0 ? '245/45 R20' : index % 3 === 1 ? '235/50 R19' : '245/35 R20'),
          loadSpeed: item.loadSpeed || (index % 3 === 0 ? '103V' : index % 3 === 1 ? '103V' : '95Y'),
          season: item.season || 'EST',
          dot: item.dot || '4425',
          mm: item.mm || 7,
          status: item.status || 'USATE BYD',
          qta: item.qta || (index % 3 === 0 ? 2 : 4),
          ubicazione: item.ubicazione || '28-A Autocenter Arese Montegrappa 58',
          note: item.note || ''
        }));

        this.listaPneumatici = [...locali, ...remoti];
      },
      error: () => {
        const salvati = localStorage.getItem('pneumatici_locali');
        if (salvati) this.listaPneumatici = JSON.parse(salvati);
      }
    });
  }

  // NUOVO METODO: Apre il dettaglio e chiama l'endpoint dei movimenti
  apriDettaglio(item: Pneumatico) {
    this.pneumaticoSelezionato = item;
    this.mostraDettaglio = true;
    this.movimentiPneumatico = []; // Reset temporaneo

    const tyreId = item.id || 0;
    
    // Qui simuliamo la chiamata HTTP all'endpoint richiesto: tyres/getmovementsfromtyreid/{id}
    // Quando integrerai HttpClient, diventerà: this.http.get<Movimento[]>(`tyres/getmovementsfromtyreid/${tyreId}`).subscribe(...)
    console.log(`Chiamata API a: tyres/getmovementsfromtyreid/${tyreId}`);
    
    setTimeout(() => {
      this.movimentiPneumatico = [
        { data: '12/06/2026 14:30', tipo: 'INGRESSO', operatore: 'Marco R.', note: 'Carico iniziale stock da accettazione' },
        { data: '14/06/2026 09:15', tipo: 'SPOSTAMENTO', operatore: 'Luca T.', note: `Spostato da ponte 2 a ${item.ubicazione}` }
      ];
    }, 300);
  }

  chiudiDettaglio() {
    this.mostraDettaglio = false;
    this.pneumaticoSelezionato = null;
    this.movimentiPneumatico = [];
  }

  inizializzaNuovoPneumatico(): Pneumatico {
    return {
      brand: '', model: '', misura: '', loadSpeed: '103V',
      season: 'EST', dot: '4425', mm: 7, status: 'USATE BYD',
      qta: 4, ubicazione: '28-A Autocenter Arese Montegrappa 58', note: ''
    };
  }

  toggleForm() {
    this.mostraForm = !this.mostraForm;
    if (!this.mostraForm) this.annullaModifica();
  }

  avviaScansioneFiltro() {
    this.mostraNotifica("Fotocamera avviata. In attesa del codice QR...", "warning");
    setTimeout(() => {
      this.testoRicerca = "245/45 R20"; 
      this.mostraNotifica("Rilevato pneumatico: 245/45 R20!", "success");
    }, 1500);
  }

  stampaQrSingolo(item: Pneumatico) {
    this.mostraNotifica(`Stampa codice QR per: ${item.brand} ${item.model}`, "success");
  }

  stampaRangeQr() {
    this.mostraNotifica("Generazione foglio di stampa per tutti i QR...", "success");
  }

  get totaleUnitaInMagazzino(): number {
    return this.listaPneumatici.reduce((acc, item) => acc + (Number(item.qta) || 0), 0);
  }

  get unitaInEsaurimento(): number {
    return this.listaPneumatici.filter(item => item.qta && item.qta <= 2).length;
  }

  mostraNotifica(testo: string, tipo: 'success' | 'danger' | 'warning' = 'success') {
    this.messaggioFeedback = { testo, tipo };
    setTimeout(() => this.messaggioFeedback = null, 3000);
  }

  setFiltroStagione(stagione: 'ALL' | 'EST' | 'INV') {
    this.stagioneSelezionata = stagione;
  }

  get pneumaticiFiltrati(): Pneumatico[] {
    return this.listaPneumatici.filter(item => {
      const matchStagione = this.stagioneSelezionata === 'ALL' || item.season === this.stagioneSelezionata;
      const query = this.testoRicerca.toLowerCase().trim();
      const matchRicerca = !query || 
        item.brand.toLowerCase().includes(query) ||
        item.model.toLowerCase().includes(query) ||
        item.misura.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query) ||
        item.ubicazione.toLowerCase().includes(query);
      return matchStagione && matchRicerca;
    });
  }

  salvaPneumatico() {
    if (!this.nuovoPneumatico.brand.trim() || !this.nuovoPneumatico.model.trim()) return;
    
    const item = { ...this.nuovoPneumatico, id: this.nuovoPneumatico.id || Math.floor(Math.random() * 1000000) };
    const salvati = localStorage.getItem('pneumatici_locali');
    let locales: Pneumatico[] = salvati ? JSON.parse(salvati) : [];

    if (this.inModifica) {
      this.listaPneumatici = this.listaPneumatici.map(p => p.id === item.id ? item : p);
      locales = locales.map(p => p.id === item.id ? item : p);
    } else {
      locales.unshift(item);
      this.listaPneumatici.unshift(item);
    }

    localStorage.setItem('pneumatici_locali', JSON.stringify(locales));
    this.annullaModifica();
  }

  avviaModifica(item: Pneumatico) {
    this.nuovoPneumatico = { ...item };
    this.inModifica = true;
    this.mostraForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  annullaModifica() {
    this.nuovoPneumatico = this.inizializzaNuovoPneumatico();
    this.inModifica = false;
    this.mostraForm = false;
  }

  eliminaPneumatico(id: number) {
    if (!confirm('Eliminare lo stock selezionato?')) return;
    this.listaPneumatici = this.listaPneumatici.filter(p => p.id !== id);
    const salvati = localStorage.getItem('pneumatici_locali');
    if (salvati) {
      let locales: Pneumatico[] = JSON.parse(salvati);
      locales = locales.filter(p => p.id !== id);
      localStorage.setItem('pneumatici_locali', JSON.stringify(locales));
    }
    this.mostraNotifica("Elemento rimosso.", "danger");
  }
}
