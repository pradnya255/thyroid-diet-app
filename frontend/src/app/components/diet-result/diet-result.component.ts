import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { ThyroidService } from '../../services/thyroid.service';
import { ThyroidResult, FoodItem } from '../../models/thyroid.model';

@Component({
  selector: 'app-diet-result',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatIconModule, MatButtonModule, MatTabsModule, MatChipsModule
  ],
  template: `
    <div class="result-page fade-up">

      <!-- No results state -->
      <div *ngIf="!result" class="empty-state">
        <div class="empty-icon"><mat-icon>science</mat-icon></div>
        <h2>No Analysis Yet</h2>
        <p>Run a thyroid analysis first to see your personalized diet plan.</p>
        <a id="go-analyze-btn" routerLink="/analyze" mat-raised-button color="primary">
          <mat-icon>biotech</mat-icon> Start Analysis
        </a>
      </div>

      <!-- Results -->
      <ng-container *ngIf="result">

        <!-- Header -->
        <div class="result-header">
          <div>
            <h1 class="page-title">Your Diet Plan</h1>
            <p class="page-sub">Generated on {{ result.generatedAt | date:'medium' }}</p>
          </div>
          <a id="re-analyze-btn" routerLink="/analyze" mat-stroked-button>
            <mat-icon>refresh</mat-icon> Re-analyze
          </a>
        </div>

        <!-- Status Banner -->
        <div class="status-banner" [style.border-color]="statusColor" [style.background]="statusBg">
          <div class="status-left">
            <div class="status-icon-wrap" [style.background]="statusColor + '22'">
              <mat-icon [style.color]="statusColor">{{ statusIcon }}</mat-icon>
            </div>
            <div>
              <div class="status-label" [style.color]="statusColor">
                {{ result.diet.label || result.diet.status }}
              </div>
              <div class="status-severity">
                Severity: <strong>{{ result.analysis.severity }}</strong>
              </div>
              <div class="status-desc">{{ result.diet.description }}</div>
            </div>
          </div>
          <div class="status-tsh-badge" [style.border-color]="statusColor">
            <span class="tsh-label">TSH</span>
            <span class="tsh-val" [style.color]="statusColor">{{ result.analysis.tsh }}</span>
            <span class="tsh-unit">mIU/L</span>
          </div>
        </div>

        <!-- Metrics Row -->
        <div class="metrics-row">
          <div class="metric-card" *ngFor="let m of metrics">
            <div class="metric-icon"><mat-icon>{{ m.icon }}</mat-icon></div>
            <div class="metric-val" [style.color]="m.color">{{ m.value || '—' }}</div>
            <div class="metric-label">{{ m.label }}</div>
            <div class="metric-sub" *ngIf="m.sub">{{ m.sub }}</div>
          </div>
        </div>

        <!-- Food Tabs -->
        <mat-tab-group id="diet-tabs" animationDuration="300ms" class="diet-tabs">

          <!-- Recommended Foods -->
          <mat-tab>
            <ng-template mat-tab-label>
              <mat-icon class="tab-icon" style="color:#10b981">check_circle</mat-icon>
              Recommended ({{ result.diet.recommended?.length || 0 }})
            </ng-template>
            <div class="tab-content">
              <p class="tab-intro">
                <mat-icon style="color:#10b981;font-size:16px">info</mat-icon>
                Include these foods regularly in your diet to support thyroid health.
              </p>
              <div class="food-grid">
                <div class="food-card recommended" *ngFor="let food of result.diet.recommended; let i = index"
                     [style.animation-delay]="(i * 0.05) + 's'">
                  <div class="food-top">
                    <div class="food-name">{{ food.name }}</div>
                    <div class="food-cat-badge">{{ food.category }}</div>
                  </div>
                  <div class="food-reason">{{ food.reason }}</div>
                  <div class="food-check"><mat-icon>check</mat-icon></div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Foods to Avoid -->
          <mat-tab>
            <ng-template mat-tab-label>
              <mat-icon class="tab-icon" style="color:#ef4444">cancel</mat-icon>
              Avoid ({{ result.diet.avoid?.length || 0 }})
            </ng-template>
            <div class="tab-content">
              <p class="tab-intro" style="border-color:rgba(239,68,68,0.2);background:rgba(239,68,68,0.05)">
                <mat-icon style="color:#ef4444;font-size:16px">warning</mat-icon>
                Limit or avoid these foods to prevent worsening your thyroid condition.
              </p>
              <div class="food-grid">
                <div class="food-card avoid" *ngFor="let food of result.diet.avoid; let i = index"
                     [style.animation-delay]="(i * 0.05) + 's'">
                  <div class="food-top">
                    <div class="food-name">{{ food.name }}</div>
                    <div class="food-cat-badge avoid-cat">{{ food.category }}</div>
                  </div>
                  <div class="food-reason">{{ food.reason }}</div>
                  <div class="food-x"><mat-icon>close</mat-icon></div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Lifestyle Tips -->
          <mat-tab>
            <ng-template mat-tab-label>
              <mat-icon class="tab-icon" style="color:#a78bfa">tips_and_updates</mat-icon>
              Tips ({{ result.diet.tips?.length || 0 }})
            </ng-template>
            <div class="tab-content">
              <div class="tips-list">
                <div class="tip-item" *ngFor="let tip of result.diet.tips; let i = index"
                     [style.animation-delay]="(i * 0.08) + 's'">
                  <div class="tip-num">{{ i + 1 }}</div>
                  <div class="tip-text">{{ tip }}</div>
                </div>
              </div>
            </div>
          </mat-tab>

        </mat-tab-group>

        <!-- Disclaimer -->
        <div class="disclaimer">
          <mat-icon>info_outline</mat-icon>
          <span>This AI-generated plan is for informational purposes only. Always consult a licensed healthcare provider before making dietary changes.</span>
        </div>

      </ng-container>
    </div>
  `,
  styles: [`
    .result-page { max-width: 960px; margin: 0 auto; }

    /* ── Empty State ──────────────────────────────────── */
    .empty-state {
      text-align: center; padding: 80px 24px;
      background: rgba(15,23,42,0.7);
      border: 1px dashed rgba(255,255,255,0.1);
      border-radius: 20px;
    }
    .empty-icon {
      width: 72px; height: 72px; border-radius: 50%;
      background: rgba(124,58,237,0.15); border: 2px solid rgba(124,58,237,0.3);
      display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
      mat-icon { font-size: 36px; color: #7c3aed; }
    }
    .empty-state h2 { font-size: 22px; color: #e2e8f0; margin-bottom: 10px; }
    .empty-state p  { color: #64748b; margin-bottom: 24px; }

    /* ── Header ───────────────────────────────────────── */
    .result-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;
    }
    .page-title { font-size: 24px; font-weight: 800; color: #f1f5f9; }
    .page-sub   { font-size: 13px; color: #64748b; margin-top: 4px; }

    /* ── Status Banner ────────────────────────────────── */
    .status-banner {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 20px;
      padding: 24px 28px; border-radius: 18px; margin-bottom: 20px;
      border: 1px solid; transition: all 0.3s;
    }
    .status-left { display: flex; align-items: flex-start; gap: 16px; flex: 1; }
    .status-icon-wrap {
      width: 52px; height: 52px; border-radius: 14px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 28px; }
    }
    .status-label    { font-size: 22px; font-weight: 800; }
    .status-severity { font-size: 13px; color: #94a3b8; margin: 4px 0; strong { color: #e2e8f0; } }
    .status-desc     { font-size: 13px; color: #94a3b8; line-height: 1.5; max-width: 520px; margin-top: 6px; }

    .status-tsh-badge {
      flex-shrink: 0; border: 2px solid; border-radius: 14px;
      padding: 12px 20px; text-align: center;
    }
    .tsh-label { display: block; font-size: 11px; font-weight: 700; color: #94a3b8; letter-spacing: 1px; }
    .tsh-val   { display: block; font-size: 28px; font-weight: 900; }
    .tsh-unit  { display: block; font-size: 11px; color: #64748b; }

    /* ── Metrics ──────────────────────────────────────── */
    .metrics-row {
      display: grid; grid-template-columns: repeat(5,1fr); gap: 12px; margin-bottom: 24px;
    }
    .metric-card {
      background: rgba(15,23,42,0.8); border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px; padding: 16px; text-align: center; transition: border-color 0.2s;
    }
    .metric-card:hover { border-color: rgba(124,58,237,0.25); }
    .metric-icon { mat-icon { font-size: 20px; color: #475569; margin-bottom: 6px; } }
    .metric-val   { font-size: 20px; font-weight: 800; color: #f1f5f9; }
    .metric-label { font-size: 11px; color: #94a3b8; margin-top: 4px; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; }
    .metric-sub   { font-size: 11px; color: #475569; margin-top: 2px; }

    /* ── Tabs ─────────────────────────────────────────── */
    .diet-tabs { background: transparent; }
    ::ng-deep .diet-tabs .mat-mdc-tab-header {
      background: rgba(15,23,42,0.7);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px 14px 0 0; overflow: hidden;
    }
    ::ng-deep .diet-tabs .mat-mdc-tab-body-wrapper {
      background: rgba(15,23,42,0.7);
      border: 1px solid rgba(255,255,255,0.06); border-top: none;
      border-radius: 0 0 14px 14px;
    }
    .tab-icon { font-size: 18px; margin-right: 6px; }

    .tab-content { padding: 20px; }
    .tab-intro {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; color: #94a3b8;
      padding: 10px 14px; border-radius: 8px;
      background: rgba(16,185,129,0.05); border: 1px solid rgba(16,185,129,0.15);
      margin-bottom: 16px;
      mat-icon { flex-shrink: 0; }
    }

    /* ── Food Grid ────────────────────────────────────── */
    .food-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }

    .food-card {
      position: relative; overflow: hidden;
      padding: 14px 16px; border-radius: 12px;
      border: 1px solid rgba(16,185,129,0.15);
      background: rgba(16,185,129,0.05);
      transition: transform 0.2s, border-color 0.2s;
      animation: fadeInCard 0.4s ease both;
    }
    .food-card.avoid {
      border-color: rgba(239,68,68,0.15); background: rgba(239,68,68,0.05);
    }
    .food-card:hover { transform: translateY(-2px); border-color: rgba(16,185,129,0.4); }
    .food-card.avoid:hover { border-color: rgba(239,68,68,0.4); }

    .food-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; margin-bottom: 8px; }
    .food-name { font-size: 14px; font-weight: 700; color: #f1f5f9; flex: 1; }
    .food-cat-badge {
      font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 20px;
      background: rgba(16,185,129,0.15); color: #10b981; white-space: nowrap;
    }
    .food-cat-badge.avoid-cat { background: rgba(239,68,68,0.15); color: #ef4444; }
    .food-reason { font-size: 12px; color: #64748b; line-height: 1.4; }

    .food-check, .food-x {
      position: absolute; top: 10px; right: 10px; opacity: 0.15;
      mat-icon { font-size: 18px; color: #10b981; }
    }
    .food-x mat-icon { color: #ef4444; }

    /* ── Tips ─────────────────────────────────────────── */
    .tips-list { display: flex; flex-direction: column; gap: 12px; }
    .tip-item {
      display: flex; align-items: flex-start; gap: 14px;
      padding: 14px 16px; border-radius: 12px;
      background: rgba(124,58,237,0.06); border: 1px solid rgba(124,58,237,0.15);
      animation: fadeInCard 0.4s ease both;
    }
    .tip-num {
      width: 28px; height: 28px; border-radius: 50%;
      background: rgba(124,58,237,0.2); border: 1px solid rgba(124,58,237,0.4);
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 800; color: #a78bfa; flex-shrink: 0;
    }
    .tip-text { font-size: 14px; color: #cbd5e1; line-height: 1.5; }

    /* ── Disclaimer ───────────────────────────────────── */
    .disclaimer {
      display: flex; align-items: flex-start; gap: 10px;
      margin-top: 20px; padding: 14px 18px;
      background: rgba(245,158,11,0.06); border: 1px solid rgba(245,158,11,0.2);
      border-radius: 12px; font-size: 12px; color: #92400e;
      color: #fbbf24;
      mat-icon { color: #f59e0b; flex-shrink: 0; margin-top: 1px; }
    }

    @keyframes fadeInCard {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: none; }
    }
    .fade-up { animation: fadeInUp 0.4s ease both; }
  `]
})
export class DietResultComponent implements OnInit {
  result: ThyroidResult | null = null;
  metrics: any[] = [];

  get statusColor(): string {
    if (!this.result) return '#7c3aed';
    const s = this.result.analysis.status;
    return s === 'hypothyroid' ? '#f59e0b' : s === 'hyperthyroid' ? '#ef4444' : '#10b981';
  }
  get statusBg(): string {
    const c = this.statusColor;
    return c + '10';
  }
  get statusIcon(): string {
    if (!this.result) return 'help';
    const s = this.result.analysis.status;
    return s === 'hypothyroid' ? 'trending_down' : s === 'hyperthyroid' ? 'trending_up' : 'check_circle';
  }

  constructor(private thyroidService: ThyroidService) {}

  ngOnInit(): void {
    this.result = this.thyroidService.currentResult();
    if (this.result) this.buildMetrics();
  }

  buildMetrics(): void {
    const a = this.result!.analysis;
    this.metrics = [
      { icon: 'science',          label: 'TSH',    value: a.tsh,        color: this.statusColor, sub: 'mIU/L' },
      { icon: 'water_drop',       label: 'T3',     value: a.t3 || '—',  color: a.t3Status === 'Normal' ? '#10b981' : '#f59e0b', sub: 'ng/dL' },
      { icon: 'water_drop',       label: 'T4',     value: a.t4 || '—',  color: a.t4Status === 'Normal' ? '#10b981' : '#f59e0b', sub: 'µg/dL' },
      { icon: 'monitor_weight',   label: 'BMI',    value: a.bmi || '—', color: this.getBmiColor(a.bmi), sub: a.bmiCategory || '' },
      { icon: 'person',           label: 'Age',    value: a.age || '—', color: '#94a3b8', sub: a.gender || '' },
    ];
  }

  getBmiColor(bmi: number | null): string {
    if (!bmi) return '#94a3b8';
    if (bmi < 18.5) return '#06b6d4';
    if (bmi < 25)   return '#10b981';
    if (bmi < 30)   return '#f59e0b';
    return '#ef4444';
  }
}
