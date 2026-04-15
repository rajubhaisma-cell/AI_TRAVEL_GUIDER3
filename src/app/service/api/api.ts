import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Api {

  private datasubject = new BehaviorSubject<any>(null);
  currentData = this.datasubject.asObservable()

  get_data(data: any) {
    if (data === null) {
      this.datasubject.next(null);  // true reset
      return;
    }
    const current = this.datasubject.getValue();
    const updated = { ...current, ...data };
    this.datasubject.next(updated);
  }
}
