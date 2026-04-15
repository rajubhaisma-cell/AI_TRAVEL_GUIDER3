import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Geolocation } from '@capacitor/geolocation';  // ✅ Add this

const FLASK_BASE = 'http://localhost:5000/api/mappls';

@Injectable({ providedIn: 'root' })
export class MapplsService {

  constructor(private http: HttpClient) {}

  // ─── GPS Coordinates ───────────────────────────────────────────────────────

  async getCurrentLocation(): Promise<{ lat: number; lon: number }> {
    try {
      // ✅ Request permission first
      const permission = await Geolocation.requestPermissions();

      if (permission.location !== 'granted') {
        throw new Error('Location permission denied');
      }

      // ✅ Get actual GPS position
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000
      });

      return {
        lat: position.coords.latitude,
        lon: position.coords.longitude
      };

    } catch (error: any) {
      throw new Error(error.message || 'Location unavailable');
    }
  }

  // ─── Reverse Geocode ────────────────────────────────────────────────────────

  getCityFromCoordinates(lat: number, lon: number): Observable<string> {
    return this.http.get<any>(`${FLASK_BASE}/reverse`, {
      params: new HttpParams()
        .set('lat', lat.toString())
        .set('lng', lon.toString())
    }).pipe(
      map(res => {
        console.log('🗺️ Mappls result:', res);
        console.log('🏘️ Localities in this pincode:', res.localities);

        if (!res) return 'Location unavailable';

        const display = res.subDistrict || res.district || res.city || res.state || 'Unknown';
        console.log('✅ Display location:', display);

        return display;
      })
    );
  }
}