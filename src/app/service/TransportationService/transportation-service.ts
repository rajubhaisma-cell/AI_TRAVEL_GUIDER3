import { Injectable } from '@angular/core';
import { from as fromPromise, Observable, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { TransportOption } from '../../interfaces/travel';

import { TrainService } from '../TrainService/train-service';
import { BusService } from '../BusService/bus-service';
import { FlightBookService } from '../FlightBookService/flight-book-service'; 	

@Injectable({ providedIn: 'root' })
export class TransportationService {

  constructor(
    private trainService:      TrainService,
    private busService:        BusService,
    private flightBookService: FlightBookService,
  ) {}

  // ─── Public API (signatures unchanged) ────────────────────────────────────

  searchTrains(from: string, to: string, date: string): Observable<TransportOption[]> {
    return fromPromise(this.trainService.getTrains(from, to)).pipe(
      catchError(err => {
        console.error('searchTrains error:', err);
        return of([]);
      })
    );
  }

  searchFlights(from: string, to: string, date: string, gpsFrom: string | null = null): Observable<TransportOption[]> {
    const flightFrom = gpsFrom ?? from;
    return fromPromise(this.flightBookService.getFlights(flightFrom, to)).pipe(
      catchError(err => {
        console.error('searchFlights error:', err);
        return of([]);
      })
    );
  }

  searchBuses(from: string, to: string, date: string): Observable<TransportOption[]> {
    return fromPromise(this.busService.getBuses(from, to)).pipe(
      catchError(err => {
        console.error('searchBuses error:', err);
        return of([]);
      })
    );
  }

  // ─── All transport options (unchanged logic) ───────────────────────────────

  getAllTransportOptions(from: string, to: string, date: string, gpsFrom: string | null = null): Observable<{
    trains:      TransportOption[];
    flights:     TransportOption[];
    buses:       TransportOption[];
    recommended: TransportOption;
  }> {
    return forkJoin({
      trains:  this.searchTrains(from, to, date),
      flights: this.searchFlights(from, to, date, gpsFrom),
      buses:   this.searchBuses(from, to, date),
    }).pipe(
      map(({ trains, flights, buses }) => ({
        trains,
        flights,
        buses,
        recommended: this.getRecommended([...trains, ...flights, ...buses]),
      })),
      catchError(err => {
        console.error('getAllTransportOptions error:', err);
        return of({ trains: [], flights: [], buses: [], recommended: {} as TransportOption });
      })
    );
  }

  // ─── Scoring (unchanged) ───────────────────────────────────────────────────

  private getRecommended(options: TransportOption[]): TransportOption {
    return options
      .map(o => ({ o, s: this.score(o) }))
      .sort((a, b) => b.s - a.s)[0]?.o || options[0];
  }

  private score(o: TransportOption): number {
    let s = 100;

    // Price penalty
    s -= o.price / 500;

    // Duration penalty — scaled by type
    if (o.type === 'flight')     s -= o.duration_hours * 10;
    else if (o.type === 'train') s -= o.duration_hours * 0.8;
    else if (o.type === 'bus')   s -= o.duration_hours * 1.0;

    // Availability
    if (o.availability === 'available') s += 30;
    if (o.availability === 'waitlist')  s -= 20;
    if (o.availability === 'sold_out')  s -= 100;

    // Type preference
    if (o.type === 'train')      s += 15;
    else if (o.type === 'bus')   s += 5;

    return s;
  }
}