import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { WebSocketService } from './services/websocket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatRippleModule, MatTooltipModule, CommonModule],
  template: `
    <div class="app-shell">
      <!-- Sidebar Navigation -->
      <nav class="sidebar">
        <div class="logo">
          <div class="logo-icon">
            <mat-icon>favorite</mat-icon>
          </div>
          <div class="logo-text">
            <span class="logo-title">ThyroGuide</span>
            <span class="logo-sub">AI Diet Advisor</span>
          </div>
        </div>

        <div class="nav-links">
          <a id="nav-dashboard" routerLink="/dashboard" routerLinkActive="active" matRipple class="nav-item">
            <mat-icon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a id="nav-analyze" routerLink="/analyze" routerLinkActive="active" matRipple class="nav-item">
            <mat-icon>biotech</mat-icon>
            <span>Analyze</span>
          </a>
          <a id="nav-results" routerLink="/results" routerLinkActive="active" matRipple class="nav-item">
            <mat-icon>restaurant_menu</mat-icon>
            <span>Diet Plan</span>
          </a>
        </div>

        <div class="sidebar-bottom">
          <div class="ws-status" [class.connected]="wsService.isConnected()">
            <div class="ws-dot"></div>
            <div class="ws-info">
              <span class="ws-label">{{ wsService.isConnected() ? 'Live' : 'Offline' }}</span>
              <span class="ws-msg">{{ wsService.lastMessage() }}</span>
            </div>
          </div>
          <div class="powered-by">Powered by MCP Server</div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content">
        <div class="top-bar">
          <div class="top-bar-right">
            <div class="live-badge" [class.live]="wsService.isConnected()">
              <span class="live-dot"></span>
              {{ wsService.isConnected() ? 'Real-time Active' : 'Connecting...' }}
            </div>
          </div>
        </div>
        <div class="page-container">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
      background: #070c18;
    }

    /* ── Sidebar ─────────────────────────────────────────── */
    .sidebar {
      width: 240px;
      min-width: 240px;
      background: rgba(10, 15, 30, 0.95);
      border-right: 1px solid rgba(124, 58, 237, 0.15);
      display: flex;
      flex-direction: column;
      padding: 20px 12px;
      backdrop-filter: blur(20px);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 10px 24px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      margin-bottom: 20px;
    }

    .logo-icon {
      width: 40px; height: 40px;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: white; font-size: 22px; }
    }

    .logo-title { display: block; font-size: 16px; font-weight: 700; color: #f1f5f9; }
    .logo-sub   { display: block; font-size: 10px; font-weight: 400; color: #64748b; letter-spacing: .5px; }

    .nav-links { display: flex; flex-direction: column; gap: 4px; flex: 1; }

    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 11px 14px;
      border-radius: 10px;
      text-decoration: none;
      color: #94a3b8;
      font-size: 14px; font-weight: 500;
      transition: all 0.2s ease;
      cursor: pointer;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    .nav-item:hover { background: rgba(124,58,237,0.1); color: #a78bfa; }
    .nav-item.active {
      background: linear-gradient(135deg, rgba(124,58,237,0.25), rgba(6,182,212,0.15));
      color: #a78bfa;
      border: 1px solid rgba(124,58,237,0.3);
    }

    /* ── Sidebar bottom ──────────────────────────────────── */
    .sidebar-bottom { margin-top: auto; }

    .ws-status {
      display: flex; align-items: flex-start; gap: 10px;
      padding: 12px;
      border-radius: 10px;
      background: rgba(239,68,68,0.08);
      border: 1px solid rgba(239,68,68,0.2);
      margin-bottom: 10px;
      transition: all 0.3s;
    }
    .ws-status.connected {
      background: rgba(16,185,129,0.08);
      border-color: rgba(16,185,129,0.2);
    }

    .ws-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #ef4444;
      margin-top: 3px;
      flex-shrink: 0;
      animation: pulse-dot 2s infinite;
    }
    .ws-status.connected .ws-dot { background: #10b981; }

    .ws-label { display: block; font-size: 12px; font-weight: 600; color: #ef4444; }
    .ws-status.connected .ws-label { color: #10b981; }
    .ws-msg { display: block; font-size: 10px; color: #64748b; margin-top: 2px; }
    .ws-info { flex: 1; min-width: 0; }

    .powered-by {
      text-align: center; font-size: 10px;
      color: #334155; letter-spacing: .5px;
    }

    /* ── Main content ────────────────────────────────────── */
    .main-content {
      flex: 1; display: flex; flex-direction: column;
      overflow: hidden; min-width: 0;
    }

    .top-bar {
      display: flex; align-items: center; justify-content: flex-end;
      padding: 12px 28px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      background: rgba(10,15,30,0.6);
      backdrop-filter: blur(10px);
    }

    .live-badge {
      display: flex; align-items: center; gap: 7px;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px; font-weight: 500;
      background: rgba(239,68,68,0.1);
      border: 1px solid rgba(239,68,68,0.2);
      color: #ef4444;
      transition: all 0.3s;
    }
    .live-badge.live {
      background: rgba(16,185,129,0.1);
      border-color: rgba(16,185,129,0.25);
      color: #10b981;
    }
    .live-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: currentColor;
      animation: pulse-dot 1.5s infinite;
    }

    .page-container {
      flex: 1; overflow-y: auto;
      padding: 28px;
    }

    @keyframes pulse-dot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.5; transform: scale(1.3); }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  constructor(public wsService: WebSocketService) {}
  ngOnInit()    { this.wsService.connect(); }
  ngOnDestroy() { this.wsService.disconnect(); }
}
