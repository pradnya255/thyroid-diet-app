import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { MatFormFieldModule, MatSuffix } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ThyroidService } from '../../services/thyroid.service';
import { WebSocketService } from '../../services/websocket.service';

@Component({
  selector: 'app-thyroid-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatSuffix, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressBarModule, MatSnackBarModule
  ],
  template: `
    <div class="form-page fade-up">

      <!-- Header -->
      <div class="page-header">
        <div class="header-icon"><mat-icon>biotech</mat-icon></div>
        <div>
          <h1 class="page-title">Thyroid Analysis</h1>
          <p class="page-sub">Enter your hormone test results for a personalized diet recommendation</p>
        </div>
      </div>

      <!-- WebSocket Live Status -->
      <div class="ws-bar" [class.ws-active]="wsService.isConnected()">
        <div class="ws-indicator">
          <span class="ws-dot-sm" [class.on]="wsService.isConnected()"></span>
          {{ wsService.isConnected() ? 'MCP Server Connected' : 'MCP Server Offline' }}
        </div>
        <span class="ws-msg-text">{{ wsService.lastMessage() }}</span>
      </div>

      <!-- Progress bar during analysis -->
      <mat-progress-bar *ngIf="isLoading" mode="indeterminate" class="progress-bar"></mat-progress-bar>

      <!-- Step indicator -->
      <div class="steps">
        <div class="step" [class.active]="true" [class.done]="true">
          <div class="step-num">1</div><span>Hormone Values</span>
        </div>
        <div class="step-line"></div>
        <div class="step" [class.active]="true">
          <div class="step-num">2</div><span>Body Metrics</span>
        </div>
        <div class="step-line"></div>
        <div class="step">
          <div class="step-num">3</div><span>Diet Results</span>
        </div>
      </div>

      <form [formGroup]="thyroidForm" (ngSubmit)="onSubmit()" class="form-grid">

        <!-- ── Hormone Values ────────────────────────────────── -->
        <div class="form-section">
          <div class="section-header">
            <mat-icon>science</mat-icon>
            <h2>Hormone Values</h2>
            <span class="required-note">* Required</span>
          </div>
          <div class="fields-grid">

            <div class="field-wrapper required-field">
              <mat-form-field appearance="fill" class="full-width">
                <mat-label>TSH Level *</mat-label>
                <input id="tsh-input" matInput type="number" step="0.01" formControlName="tsh"
                       placeholder="e.g. 2.5">
                <mat-hint>Normal: 0.5 – 4.5 mIU/L</mat-hint>
                <span matSuffix>mIU/L</span>
                <mat-error *ngIf="f['tsh'].hasError('required')">TSH is required</mat-error>
                <mat-error *ngIf="f['tsh'].hasError('min')">Must be ≥ 0</mat-error>
              </mat-form-field>
              <div class="tsh-indicator" *ngIf="tshValue !== null">
                <span [class]="getTshClass()">{{ getTshStatus() }}</span>
              </div>
            </div>

            <mat-form-field appearance="fill">
              <mat-label>T3 Level</mat-label>
              <input id="t3-input" matInput type="number" step="0.1" formControlName="t3" placeholder="e.g. 120">
              <mat-hint>Normal: 80 – 180 ng/dL</mat-hint>
              <span matSuffix>ng/dL</span>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>T4 Level</mat-label>
              <input id="t4-input" matInput type="number" step="0.1" formControlName="t4" placeholder="e.g. 8.0">
              <mat-hint>Normal: 5 – 12 µg/dL</mat-hint>
              <span matSuffix>µg/dL</span>
            </mat-form-field>

          </div>
        </div>

        <!-- ── Body Metrics ──────────────────────────────────── -->
        <div class="form-section">
          <div class="section-header">
            <mat-icon>monitor_weight</mat-icon>
            <h2>Body Metrics</h2>
            <span class="optional-note">Optional — for BMI calculation</span>
          </div>
          <div class="fields-grid">

            <mat-form-field appearance="fill">
              <mat-label>Weight</mat-label>
              <input id="weight-input" matInput type="number" step="0.5" formControlName="weight" placeholder="e.g. 65">
              <span matSuffix>kg</span>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Height</mat-label>
              <input id="height-input" matInput type="number" step="1" formControlName="height" placeholder="e.g. 165">
              <span matSuffix>cm</span>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Age</mat-label>
              <input id="age-input" matInput type="number" step="1" formControlName="age" placeholder="e.g. 35">
              <span matSuffix>yrs</span>
              <mat-error *ngIf="f['age'].hasError('min')">Age must be ≥ 1</mat-error>
              <mat-error *ngIf="f['age'].hasError('max')">Age must be ≤ 120</mat-error>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Gender</mat-label>
              <mat-select id="gender-select" formControlName="gender">
                <mat-option value="female">Female</mat-option>
                <mat-option value="male">Male</mat-option>
                <mat-option value="other">Other / Prefer not to say</mat-option>
              </mat-select>
            </mat-form-field>

          </div>

          <!-- Live BMI Preview -->
          <div class="bmi-preview" *ngIf="bmiPreview">
            <mat-icon>straighten</mat-icon>
            <span>Estimated BMI: <strong>{{ bmiPreview }}</strong></span>
            <span class="bmi-cat" [style.color]="bmiColor">{{ bmiCategory }}</span>
          </div>
        </div>

        <!-- ── Actions ───────────────────────────────────────── -->
        <div class="form-actions">
          <button id="reset-btn" type="button" mat-stroked-button (click)="resetForm()" [disabled]="isLoading">
            <mat-icon>refresh</mat-icon> Reset
          </button>
          <button id="submit-btn" type="submit" mat-raised-button color="primary"
                  [disabled]="thyroidForm.invalid || isLoading" class="submit-btn">
            <mat-icon>{{ isLoading ? 'hourglass_empty' : 'send' }}</mat-icon>
            {{ isLoading ? 'Analyzing...' : 'Get Diet Plan' }}
          </button>
        </div>

        <!-- Live update log -->
        <div class="live-log" *ngIf="liveMessages.length > 0">
          <div class="log-header"><mat-icon>terminal</mat-icon> Live MCP Updates</div>
          <div class="log-entry" *ngFor="let msg of liveMessages">
            <span class="log-dot"></span> {{ msg }}
          </div>
        </div>

      </form>
    </div>
  `,
  styles: [`
    .form-page { max-width: 780px; margin: 0 auto; }

    /* ── Header ───────────────────────────────────────── */
    .page-header {
      display: flex; align-items: center; gap: 16px; margin-bottom: 20px;
    }
    .header-icon {
      width: 52px; height: 52px; border-radius: 14px;
      background: linear-gradient(135deg, #7c3aed, #06b6d4);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: white; font-size: 26px; }
    }
    .page-title { font-size: 24px; font-weight: 800; color: #f1f5f9; }
    .page-sub   { font-size: 13px; color: #64748b; margin-top: 4px; }

    /* ── WS Bar ───────────────────────────────────────── */
    .ws-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 16px; border-radius: 10px; margin-bottom: 16px;
      background: rgba(239,68,68,0.07); border: 1px solid rgba(239,68,68,0.2);
      font-size: 12px; transition: all 0.3s;
    }
    .ws-bar.ws-active {
      background: rgba(16,185,129,0.07); border-color: rgba(16,185,129,0.2);
    }
    .ws-indicator { display: flex; align-items: center; gap: 7px; font-weight: 600; color: #ef4444; }
    .ws-bar.ws-active .ws-indicator { color: #10b981; }
    .ws-dot-sm {
      width: 7px; height: 7px; border-radius: 50%; background: #ef4444;
      animation: pulse 2s infinite;
    }
    .ws-dot-sm.on { background: #10b981; }
    .ws-msg-text { color: #64748b; font-size: 11px; }

    .progress-bar { border-radius: 4px; margin-bottom: 12px; }

    /* ── Steps ────────────────────────────────────────── */
    .steps {
      display: flex; align-items: center; gap: 0;
      margin-bottom: 24px; padding: 16px 20px;
      background: rgba(15,23,42,0.7);
      border: 1px solid rgba(255,255,255,0.06); border-radius: 14px;
    }
    .step {
      display: flex; align-items: center; gap: 8px;
      font-size: 12px; color: #475569; font-weight: 500;
    }
    .step.active { color: #a78bfa; }
    .step.done   { color: #10b981; }
    .step-num {
      width: 24px; height: 24px; border-radius: 50%;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; flex-shrink: 0;
    }
    .step.active .step-num { background: rgba(124,58,237,0.3); border-color: #7c3aed; color: #a78bfa; }
    .step.done  .step-num  { background: rgba(16,185,129,0.2); border-color: #10b981;  color: #10b981; }
    .step-line { flex: 1; height: 1px; background: rgba(255,255,255,0.07); margin: 0 12px; }

    /* ── Form Sections ────────────────────────────────── */
    .form-grid { display: flex; flex-direction: column; gap: 20px; }

    .form-section {
      background: rgba(15,23,42,0.8);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 16px; padding: 24px;
      transition: border-color 0.2s;
    }
    .form-section:hover { border-color: rgba(124,58,237,0.2); }

    .section-header {
      display: flex; align-items: center; gap: 10px;
      margin-bottom: 20px;
      h2 { font-size: 15px; font-weight: 700; color: #e2e8f0; flex: 1; }
      mat-icon { color: #7c3aed; }
    }
    .required-note { font-size: 11px; color: #7c3aed; }
    .optional-note { font-size: 11px; color: #475569; }

    .fields-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

    .field-wrapper { display: flex; flex-direction: column; gap: 6px; }
    .required-field mat-form-field { --mdc-filled-text-field-active-indicator-color: #7c3aed; }

    .tsh-indicator span {
      font-size: 12px; font-weight: 700; padding: 3px 10px;
      border-radius: 20px;
    }
    .tsh-hypo { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .tsh-hyper{ background: rgba(239,68,68,0.15);  color: #ef4444; }
    .tsh-norm { background: rgba(16,185,129,0.15); color: #10b981; }

    /* ── BMI Preview ─────────────────────────────────── */
    .bmi-preview {
      display: flex; align-items: center; gap: 10px;
      margin-top: 16px; padding: 10px 14px;
      background: rgba(124,58,237,0.08); border: 1px solid rgba(124,58,237,0.2);
      border-radius: 10px; font-size: 13px; color: #94a3b8;
      mat-icon { color: #7c3aed; font-size: 18px; }
      strong { color: #f1f5f9; }
    }
    .bmi-cat { font-size: 12px; font-weight: 700; }

    /* ── Actions ──────────────────────────────────────── */
    .form-actions {
      display: flex; justify-content: flex-end; gap: 12px; padding-top: 4px;
    }
    .submit-btn { padding: 0 28px; height: 44px; font-size: 15px; font-weight: 600; }

    /* ── Live Log ─────────────────────────────────────── */
    .live-log {
      background: rgba(0,0,0,0.4);
      border: 1px solid rgba(124,58,237,0.2);
      border-radius: 10px; padding: 14px;
      font-family: 'Courier New', monospace; font-size: 12px;
    }
    .log-header {
      display: flex; align-items: center; gap: 7px;
      color: #7c3aed; font-weight: 700; margin-bottom: 10px;
      mat-icon { font-size: 16px; }
    }
    .log-entry {
      display: flex; align-items: center; gap: 8px;
      color: #94a3b8; padding: 3px 0;
      animation: fadeIn 0.3s ease;
    }
    .log-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #10b981; flex-shrink: 0;
    }

    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
    @keyframes fadeIn { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:none} }
    @keyframes fadeInUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
    .fade-up { animation: fadeInUp 0.4s ease both; }
  `]
})
export class ThyroidFormComponent implements OnInit, OnDestroy {
  thyroidForm!: FormGroup;
  isLoading = false;
  liveMessages: string[] = [];
  bmiPreview: string | null = null;
  bmiCategory = '';
  bmiColor = '#94a3b8';
  private wsSub?: Subscription;

  get f() { return this.thyroidForm.controls; }
  get tshValue(): number | null {
    const v = this.thyroidForm.get('tsh')?.value;
    return v !== null && v !== '' ? parseFloat(v) : null;
  }

  constructor(
    private fb: FormBuilder,
    private thyroidService: ThyroidService,
    public wsService: WebSocketService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.thyroidForm = this.fb.group({
      tsh:    [null, [Validators.required, Validators.min(0)]],
      t3:     [null],
      t4:     [null],
      weight: [null],
      height: [null],
      age:    [null, [Validators.min(1), Validators.max(120)]],
      gender: ['female'],
    });

    // Live BMI preview
    this.thyroidForm.valueChanges.subscribe(v => this.updateBMI(v));

    // Subscribe WebSocket messages
    this.wsSub = this.wsService.messages$.subscribe(msg => {
      if (msg.message) this.liveMessages = [...this.liveMessages.slice(-4), `[${msg.type}] ${msg.message}`];
    });
  }

  ngOnDestroy(): void { this.wsSub?.unsubscribe(); }

  getTshStatus(): string {
    const v = this.tshValue;
    if (v === null) return '';
    if (v > 4.5) return '⬆ Hypothyroid range';
    if (v < 0.5) return '⬇ Hyperthyroid range';
    return '✓ Normal range';
  }

  getTshClass(): string {
    const v = this.tshValue;
    if (v === null) return '';
    if (v > 4.5) return 'tsh-hypo';
    if (v < 0.5) return 'tsh-hyper';
    return 'tsh-norm';
  }

  updateBMI(v: any): void {
    if (v.weight && v.height && v.weight > 0 && v.height > 0) {
      const hm = v.height / 100;
      const bmi = parseFloat((v.weight / (hm * hm)).toFixed(1));
      this.bmiPreview = bmi.toString();
      if (bmi < 18.5) { this.bmiCategory = 'Underweight'; this.bmiColor = '#06b6d4'; }
      else if (bmi < 25) { this.bmiCategory = 'Normal Weight'; this.bmiColor = '#10b981'; }
      else if (bmi < 30) { this.bmiCategory = 'Overweight'; this.bmiColor = '#f59e0b'; }
      else { this.bmiCategory = 'Obese'; this.bmiColor = '#ef4444'; }
    } else {
      this.bmiPreview = null;
    }
  }

  onSubmit(): void {
    if (this.thyroidForm.invalid) return;
    this.isLoading = true;
    this.liveMessages = [];

    const payload = {
      tsh:    parseFloat(this.f['tsh'].value),
      t3:     this.f['t3'].value   ? parseFloat(this.f['t3'].value)     : undefined,
      t4:     this.f['t4'].value   ? parseFloat(this.f['t4'].value)     : undefined,
      weight: this.f['weight'].value ? parseFloat(this.f['weight'].value) : undefined,
      height: this.f['height'].value ? parseFloat(this.f['height'].value) : undefined,
      age:    this.f['age'].value   ? parseFloat(this.f['age'].value)   : undefined,
      gender: this.f['gender'].value || undefined,
    };

    this.thyroidService.analyze(payload).subscribe({
      next: (result) => {
        this.thyroidService.currentResult.set(result);
        this.isLoading = false;
        this.snackBar.open('✅ Analysis complete! Redirecting to your diet plan...', '', { duration: 2500 });
        setTimeout(() => this.router.navigate(['/results']), 1000);
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('❌ Error: ' + (err.error?.error || 'Backend unavailable'), 'Close', { duration: 4000 });
      }
    });
  }

  resetForm(): void {
    this.thyroidForm.reset({ gender: 'female' });
    this.liveMessages = [];
    this.bmiPreview = null;
  }
}
