import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ThyroidInput, ThyroidResult } from '../models/thyroid.model';

@Injectable({ providedIn: 'root' })
export class ThyroidService {
  private readonly API_URL = 'http://localhost:3000/api';
  currentResult = signal<ThyroidResult | null>(null);

  constructor(private http: HttpClient) {}

  analyze(input: ThyroidInput): Observable<ThyroidResult> {
    return this.http.post<ThyroidResult>(`${this.API_URL}/thyroid/analyze`, input);
  }

  checkHealth(): Observable<any> {
    return this.http.get(`${this.API_URL}/health`);
  }
}
