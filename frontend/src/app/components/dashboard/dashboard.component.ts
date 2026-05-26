import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { CommonModule } from '@angular/common';

interface RangeCard {
  label: string;
  range: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  desc: string;
}

interface FactCard {
  icon: string;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, MatIconModule, MatButtonModule, MatRippleModule, CommonModule],
  template: `
    <div class="dashboard fade-up">

      <!-- Hero -->
      <div class="hero-card">
        <div class="hero-glow"></div>
        <div class="hero-content">
          <div class="hero-badge">
            <mat-icon>auto_awesome</mat-icon> AI-Powered Analysis
          </div>
          <h1 class="hero-title">Thyroid Diet<br><span class="gradient-text">Recommendation Engine</span></h1>
          <p class="hero-sub">
            Enter your TSH, T3, and T4 values to receive a personalized diet plan
            powered by our MCP AI server with real-time WebSocket updates.
          </p>
          <a id="start-analysis-btn" routerLink="/analyze" class="hero-btn" matRipple>
            <mat-icon>biotech</mat-icon>
            Start Analysis
          </a>
        </div>
        <div class="hero-visual">
          <div class="orb orb-1"></div>
          <div class="orb orb-2"></div>
          <div class="hormone-rings">
            <div class="ring ring-1">
              <span class="ring-label">TSH</span>
              <span class="ring-val">0.5 – 4.5</span>
              <span class="ring-unit">mIU/L</span>
            </div>
          </div>
        </div>
      </div>

      <!-- TSH Reference Ranges -->
      <h2 class="section-title">TSH Reference Ranges</h2>
      <div class="range-grid">
        <div *ngFor="let card of ranges" class="range-card"
             [style.border-color]="card.border"
             [style.background]="card.bg">
          <div class="range-icon" [style.color]="card.color">
            <mat-icon>{{ card.icon }}</mat-icon>
          </div>
          <div class="range-info">
            <span class="range-label">{{ card.label }}</span>
            <span class="range-val" [style.color]="card.color">{{ card.range }}</span>
            <span class="range-desc">{{ card.desc }}</span>
          </div>
        </div>
      </div>

      <!-- Hormone Reference -->
      <h2 class="section-title" style="margin-top:32px">Hormone Normal Ranges</h2>
      <div class="hormone-grid">
        <div class="hormone-card" *ngFor="let h of hormones">
          <div class="hormone-name">{{ h.name }}</div>
          <div class="hormone-range">{{ h.range }}</div>
          <div class="hormone-unit">{{ h.unit }}</div>
          <div class="hormone-bar">
            <div class="hormone-fill" [style.width]="h.fill" [style.background]="h.color"></div>
          </div>
        </div>
      </div>

      <!-- Quick Facts -->
      <h2 class="section-title" style="margin-top:32px">Thyroid Health Facts</h2>
      <div class="facts-grid">
        <div class="fact-card" *ngFor="let f of facts; let i = index" [style.animation-delay]="(i*0.1)+'s'">
          <div class="fact-icon">
            <mat-icon>{{ f.icon }}</mat-icon>
          </div>
          <div class="fact-title">{{ f.title }}</div>
          <div class="fact-desc">{{ f.desc }}</div>
        </div>
      </div>

      <!-- CTA -->
      <div class="cta-bar">
        <mat-icon>arrow_forward</mat-icon>
        Ready to get your personalized plan?
        <a id="cta-analyze-btn" routerLink="/analyze" class="cta-link">Analyze Now</a>
      </div>

    </div>
  `,
  styles: [`
    .dashboard { max-width: 960px; margin: 0 auto; }

    /* ── Hero ─────────────────────────────────────────── */
    .hero-card {
      position: relative; overflow: hidden;
      background: linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,10,60,0.9));
      border: 1px solid rgba(124,58,237,0.25);
      border-radius: 20px;
      padding: 40px;
      margin-bottom: 36px;
      display: flex; align-items: center; justify-content: space-between; gap: 24px;
    }
    .hero-glow {
      position: absolute; top: -60px; right: -60px;
      width: 280px; height: 280px; border-radius: 50%;
      background: radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%);
      pointer-events: none;
    }
    .hero-content { flex: 1; z-index: 1; }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 6px;
      background: rgba(124,58,237,0.15); border: 1px solid rgba(124,58,237,0.3);
      border-radius: 20px; padding: 4px 12px;
      font-size: 12px; font-weight: 600; color: #a78bfa;
      margin-bottom: 16px;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .hero-title {
      font-size: 32px; font-weight: 800; line-height: 1.2;
      color: #f1f5f9; margin-bottom: 14px;
    }
    .gradient-text {
      background: linear-gradient(90deg, #a78bfa, #06b6d4);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .hero-sub { font-size: 14px; color: #94a3b8; line-height: 1.6; max-width: 440px; margin-bottom: 24px; }
    .hero-btn {
      display: inline-flex; align-items: center; gap: 8px;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      color: white; padding: 12px 24px; border-radius: 12px;
      font-size: 15px; font-weight: 600; text-decoration: none;
      transition: transform 0.2s, box-shadow 0.2s;
      mat-icon { font-size: 20px; }
    }
    .hero-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(124,58,237,0.4); }

    .hero-visual { position: relative; width: 160px; height: 160px; flex-shrink: 0; }
    .orb {
      position: absolute; border-radius: 50%;
      animation: float 4s ease-in-out infinite;
    }
    .orb-1 { width: 120px; height: 120px; top: 20px; left: 20px;
      background: radial-gradient(circle, rgba(124,58,237,0.4), transparent 70%); }
    .orb-2 { width: 80px; height: 80px; top: 40px; left: 40px;
      background: radial-gradient(circle, rgba(6,182,212,0.3), transparent 70%);
      animation-delay: -2s; }
    .hormone-rings { position: absolute; top: 30px; left: 30px; z-index: 2; text-align: center; }
    .ring {
      border: 2px solid rgba(124,58,237,0.5); border-radius: 50%;
      width: 100px; height: 100px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
    }
    .ring-label { font-size: 11px; color: #94a3b8; font-weight: 600; }
    .ring-val   { font-size: 13px; color: #a78bfa; font-weight: 700; }
    .ring-unit  { font-size: 10px; color: #64748b; }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50%       { transform: translateY(-10px); }
    }

    /* ── Sections ─────────────────────────────────────── */
    .section-title {
      font-size: 16px; font-weight: 700; color: #cbd5e1;
      margin-bottom: 14px; display: flex; align-items: center; gap: 8px;
    }

    /* ── Range Grid ───────────────────────────────────── */
    .range-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }

    .range-card {
      display: flex; align-items: center; gap: 14px;
      padding: 18px;
      border-radius: 14px;
      border: 1px solid transparent;
      transition: transform 0.2s;
    }
    .range-card:hover { transform: translateY(-2px); }
    .range-icon { mat-icon { font-size: 28px; width: 28px; height: 28px; } }
    .range-label { display: block; font-size: 13px; font-weight: 700; color: #f1f5f9; }
    .range-val   { display: block; font-size: 18px; font-weight: 800; margin: 2px 0; }
    .range-desc  { display: block; font-size: 11px; color: #94a3b8; }

    /* ── Hormone Grid ─────────────────────────────────── */
    .hormone-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
    .hormone-card {
      background: rgba(15,23,42,0.7);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px; padding: 18px;
      transition: border-color 0.2s;
    }
    .hormone-card:hover { border-color: rgba(124,58,237,0.3); }
    .hormone-name  { font-size: 13px; font-weight: 700; color: #94a3b8; }
    .hormone-range { font-size: 22px; font-weight: 800; color: #f1f5f9; margin: 4px 0; }
    .hormone-unit  { font-size: 11px; color: #64748b; margin-bottom: 10px; }
    .hormone-bar   { height: 4px; background: rgba(255,255,255,0.06); border-radius: 2px; }
    .hormone-fill  { height: 100%; border-radius: 2px; transition: width 0.8s ease; }

    /* ── Facts Grid ───────────────────────────────────── */
    .facts-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
    .fact-card {
      background: rgba(15,23,42,0.7);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px; padding: 20px;
      animation: fadeInUp 0.5s ease both;
      transition: border-color 0.2s, transform 0.2s;
    }
    .fact-card:hover { border-color: rgba(124,58,237,0.25); transform: translateY(-2px); }
    .fact-icon { mat-icon { font-size: 28px; color: #7c3aed; margin-bottom: 10px; } }
    .fact-title { font-size: 13px; font-weight: 700; color: #e2e8f0; margin-bottom: 6px; }
    .fact-desc  { font-size: 12px; color: #64748b; line-height: 1.5; }

    /* ── CTA Bar ──────────────────────────────────────── */
    .cta-bar {
      display: flex; align-items: center; gap: 10px;
      margin-top: 28px;
      padding: 16px 24px;
      background: rgba(124,58,237,0.08);
      border: 1px solid rgba(124,58,237,0.2);
      border-radius: 14px;
      font-size: 14px; color: #94a3b8;
      mat-icon { color: #7c3aed; }
    }
    .cta-link {
      margin-left: auto;
      color: #a78bfa; font-weight: 600; text-decoration: none;
      border-bottom: 1px solid rgba(167,139,250,0.4);
      padding-bottom: 1px;
      transition: color 0.2s;
    }
    .cta-link:hover { color: #06b6d4; }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DashboardComponent {
  ranges: RangeCard[] = [
    {
      label: 'Hypothyroid',
      range: 'TSH > 4.5 mIU/L',
      icon: 'trending_down',
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.08)',
      border: 'rgba(245,158,11,0.25)',
      desc: 'Underactive thyroid — needs dietary support'
    },
    {
      label: 'Normal',
      range: 'TSH 0.5–4.5 mIU/L',
      icon: 'check_circle',
      color: '#10b981',
      bg: 'rgba(16,185,129,0.08)',
      border: 'rgba(16,185,129,0.25)',
      desc: 'Healthy thyroid function — maintain balance'
    },
    {
      label: 'Hyperthyroid',
      range: 'TSH < 0.5 mIU/L',
      icon: 'trending_up',
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.08)',
      border: 'rgba(239,68,68,0.25)',
      desc: 'Overactive thyroid — reduce stimulation'
    }
  ];

  hormones = [
    { name: 'TSH', range: '0.5 – 4.5', unit: 'mIU/L (milli-international units/L)', fill: '60%', color: '#7c3aed' },
    { name: 'T3',  range: '80 – 180',  unit: 'ng/dL (nanograms/deciliter)',         fill: '50%', color: '#06b6d4' },
    { name: 'T4',  range: '5 – 12',    unit: 'µg/dL (micrograms/deciliter)',         fill: '55%', color: '#10b981' },
  ];

  facts: FactCard[] = [
    { icon: 'people', title: '1 in 8 Women Affected', desc: 'Thyroid disorders are 8x more common in women than men, often going undiagnosed for years.' },
    { icon: 'restaurant', title: 'Diet Makes a Difference', desc: 'Specific nutrients like iodine, selenium, and zinc directly regulate thyroid hormone synthesis.' },
    { icon: 'schedule', title: 'Consistent Meal Timing', desc: 'Eating at regular intervals helps stabilize thyroid hormone levels and metabolic rate.' },
    { icon: 'spa', title: 'Stress & Cortisol', desc: 'Chronic stress elevates cortisol, which suppresses TSH production and disrupts thyroid balance.' },
    { icon: 'science', title: 'MCP AI Analysis', desc: 'Our Model Context Protocol server processes your hormone data to generate evidence-based diet plans.' },
    { icon: 'bolt', title: 'Real-time Updates', desc: 'WebSocket technology delivers live analysis progress and instant diet recommendations.' },
  ];
}
