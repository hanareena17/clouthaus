import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timer, of } from 'rxjs';
import { switchMap, shareReplay, catchError, map, distinctUntilChanged } from 'rxjs/operators';
import { GeneralJson } from '../models/general';
import { APP_CONSTANTS } from '../core/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class GeneralService {
  private readonly baseUrl = 'assets/general.json';
  private cachedData: GeneralJson | null = null;

  public general$: Observable<GeneralJson> = timer(0, APP_CONSTANTS.JSON_UPDATE_INTERVAL).pipe(
    switchMap(() => {
      const url = `${this.baseUrl}?t=${Date.now()}`;
      return this.http.get<GeneralJson>(url, { 
        headers: { 
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        } 
      }).pipe(
        catchError((error: Error) => {
          return of(this.cachedData || {
            response: 'ERROR',
            content: null
          } as GeneralJson);
        }),
        map((data: GeneralJson) => {
          if (data && data.response !== 'ERROR' && data.content) {
            this.cachedData = data;
            return data;
          }
          return this.cachedData || data;
        })
      );
    }),
    distinctUntilChanged((prev: GeneralJson, curr: GeneralJson) => {
      const prevStr = JSON.stringify(prev);
      const currStr = JSON.stringify(curr);
      return prevStr === currStr;
    }),
    shareReplay(1)
  );

  constructor(private http: HttpClient) {}
}