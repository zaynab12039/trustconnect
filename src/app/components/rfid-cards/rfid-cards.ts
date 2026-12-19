
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  OnDestroy,
  Output
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

import { CyberGuardApiService } from '../../services/cyberguard-api.service';

import {
  RfidCard,
  PendingRfidScan
} from '../../models/cyberguard.model';

@Component({
  selector: 'app-rfid-cards',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './rfid-cards.html',
  styleUrl: './rfid-cards.css'
})
export class RfidCardsComponent implements OnInit, OnDestroy {

  @Input() isAdmin = false;

  @Output() errorOccurred = new EventEmitter<string>();
  @Output() successOccurred = new EventEmitter<string>();

  cards: RfidCard[] = [];
  pendingScans: PendingRfidScan[] = [];

  ownerNames: { [uid: string]: string } = {};

  newCardUid = '';
  newCardOwner = '';

  cardSearchText = '';
  cardStatusFilter = 'All';

  actionLoading = false;
  registeringPendingUid: string | null = null;

  private pendingScansSubscription?: Subscription;

  constructor(private api: CyberGuardApiService) {}

  ngOnInit(): void {
    this.loadCards();

    if (this.isAdmin) {
      this.startPendingScansPolling();
    }
  }

  ngOnDestroy(): void {
    this.pendingScansSubscription?.unsubscribe();
  }

  // REGISTERED CARDS

  loadCards(): void {
    this.api.getCards().subscribe({
      next: response => {
        this.cards = response.data || [];
      },
      error: error => {
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  registerCard(): void {
    if (!this.isAdmin || this.actionLoading) {
      return;
    }

    const uid = this.newCardUid.trim().toUpperCase();
    const ownerName = this.newCardOwner.trim();

    if (!uid || !ownerName) {
      this.errorOccurred.emit(
        'Please enter both the RFID card UID and owner name.'
      );
      return;
    }

    this.actionLoading = true;

    this.api.registerCard({ uid, ownerName }).subscribe({
      next: response => {
        this.actionLoading = false;

        this.newCardUid = '';
        this.newCardOwner = '';

        this.successOccurred.emit(
          response.message || 'RFID card registered successfully.'
        );

        this.loadCards();
        this.loadPendingScans();
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  // PENDING RFID SCANS

  startPendingScansPolling(): void {
    this.pendingScansSubscription = interval(3000).pipe(
      startWith(0),
      switchMap(() => this.api.getPendingRfidScans())
    ).subscribe({
      next: response => {
        this.pendingScans = response.data || [];
      },
      error: error => {
        if (error?.status === 401 || error?.status === 403) {
          this.errorOccurred.emit(this.getErrorMessage(error));
        }
      }
    });
  }

  loadPendingScans(): void {
    if (!this.isAdmin) {
      return;
    }

    this.api.getPendingRfidScans().subscribe({
      next: response => {
        this.pendingScans = response.data || [];
      },
      error: error => {
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  registerPendingCard(scan: PendingRfidScan): void {
    if (!this.isAdmin || this.registeringPendingUid) {
      return;
    }

    const ownerName = (this.ownerNames[scan.uid] || '').trim();

    if (!ownerName) {
      this.errorOccurred.emit(
        'Please enter the owner name before registering this card.'
      );
      return;
    }

    this.registeringPendingUid = scan.uid;

    this.api.registerCard({
      uid: scan.uid,
      ownerName
    }).subscribe({
      next: response => {
        this.registeringPendingUid = null;

        delete this.ownerNames[scan.uid];

        this.successOccurred.emit(
          response.message ||
          `RFID card ${scan.uid} registered successfully.`
        );

        this.loadCards();
        this.loadPendingScans();
      },
      error: error => {
        this.registeringPendingUid = null;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  // CARD STATUS

  toggleCardStatus(card: RfidCard): void {
    if (!this.isAdmin || this.actionLoading) {
      return;
    }

    const newStatus: 'ACTIVE' | 'BLOCKED' =
      card.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';

    this.actionLoading = true;

    this.api.updateCardStatus(card._id, newStatus).subscribe({
      next: response => {
        this.actionLoading = false;

        this.successOccurred.emit(
          response.message ||
          `Card ${newStatus === 'BLOCKED' ? 'blocked' : 'activated'} successfully.`
        );

        this.loadCards();
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  // DELETE CARD

  deleteCard(card: RfidCard): void {
    if (!this.isAdmin || this.actionLoading) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete the RFID card belonging to ${card.ownerName}?`
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;

    this.api.deleteCard(card._id).subscribe({
      next: response => {
        this.actionLoading = false;

        this.successOccurred.emit(
          response.message || 'RFID card deleted successfully.'
        );

        this.loadCards();
      },
      error: error => {
        this.actionLoading = false;
        this.errorOccurred.emit(this.getErrorMessage(error));
      }
    });
  }

  // CARD STATISTICS

  get totalCards(): number {
    return this.cards.length;
  }

  get activeCards(): number {
    return this.cards.filter(card => card.status === 'ACTIVE').length;
  }

  get blockedCards(): number {
    return this.cards.filter(card => card.status === 'BLOCKED').length;
  }

  // CARD FILTERING

  get filteredCards(): RfidCard[] {
    const search = this.cardSearchText.trim().toLowerCase();

    return this.cards.filter(card => {
      const matchesSearch =
        card.uid.toLowerCase().includes(search) ||
        card.ownerName.toLowerCase().includes(search);

      const matchesStatus =
        this.cardStatusFilter === 'All' ||
        card.status === this.cardStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  // ERROR HANDLING

  private getErrorMessage(error: any): string {
    if (error?.status === 0) {
      return 'Unable to connect to the backend. Make sure the TrustConnect server is running on port 3000.';
    }

    if (error?.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }

    if (error?.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    return error?.error?.message ||
      'Something went wrong while managing RFID cards.';
  }
}
