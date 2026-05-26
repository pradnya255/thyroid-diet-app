import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { WebSocketMessage } from '../models/thyroid.model';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private ws: WebSocket | null = null;
  private readonly WS_URL = 'ws://localhost:3000/ws';

  messages$ = new Subject<WebSocketMessage>();
  isConnected = signal(false);
  lastMessage = signal<string>('Waiting for connection...');

  connect(): void {
    try {
      this.ws = new WebSocket(this.WS_URL);

      this.ws.onopen = () => {
        this.isConnected.set(true);
        this.lastMessage.set('Live connection established');
      };

      this.ws.onmessage = (event) => {
        const msg: WebSocketMessage = JSON.parse(event.data);
        this.messages$.next(msg);
        if (msg.message) this.lastMessage.set(msg.message);
      };

      this.ws.onclose = () => {
        this.isConnected.set(false);
        this.lastMessage.set('Reconnecting...');
        setTimeout(() => this.connect(), 3000);
      };

      this.ws.onerror = () => {
        this.isConnected.set(false);
        this.lastMessage.set('Connection error');
      };
    } catch (e) {
      this.isConnected.set(false);
    }
  }

  disconnect(): void {
    this.ws?.close();
  }
}
