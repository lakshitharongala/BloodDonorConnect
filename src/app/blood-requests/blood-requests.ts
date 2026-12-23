import {
  Component,
  OnInit,
  ChangeDetectorRef,
  DestroyRef,
  inject
} from '@angular/core';

import { Router } from '@angular/router';

import {
  DonorProfile,
  DonorProfileService
} from '../services/donor-profile';

import {
  BloodRequestService,
  ReceivedBloodRequest,
  SentBloodRequest
} from '../services/blood-request';

import { finalize, timeout } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-blood-requests',
  standalone: true,
  imports: [],
  templateUrl: './blood-requests.html',
  styleUrl: './blood-requests.css'
})
export class BloodRequests implements OnInit {

  donor: DonorProfile | null = null;

  isLoading = true;

  activeTab: 'received' | 'sent' = 'received';

  errorMessage = '';
  successMessage = '';

  // Received blood requests
  receivedRequests: ReceivedBloodRequest[] = [];

  isLoadingRequests = false;
  requestErrorMessage = '';

  respondingRequestId: number | null = null;
  respondingStatus: 'Accepted' | 'Rejected' | null = null;

  requestActionError = '';

  // Sent blood requests
  sentRequests: SentBloodRequest[] = [];

  isLoadingSentRequests = false;
  sentRequestErrorMessage = '';

  // Accepted request contact
  contactingRequestId: number | null = null;
  acceptedContactError = '';

  // Request-specific contact permission
  updatingPermissionRequestId: number | null = null;
  contactPermissionError = '';

  private destroyRef = inject(DestroyRef);

  constructor(
    private donorProfileService: DonorProfileService,
    private bloodRequestService: BloodRequestService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadProfile();
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  get isProcessing(): boolean {

    return (
      this.respondingRequestId !== null ||
      this.contactingRequestId !== null ||
      this.updatingPermissionRequestId !== null
    );
  }

  goToHome(): void {

    if (this.isProcessing) return;

    this.router.navigate(['/']);
  }

  goToDashboard(): void {

    if (this.isProcessing) return;

    this.router.navigate(['/dashboard']);
  }

  goToFindDonors(): void {

    if (this.isProcessing) return;

    this.router.navigate(['/find-donors']);
  }

  selectTab(tab: 'received' | 'sent'): void {

    if (this.isProcessing) return;

    this.activeTab = tab;
    this.successMessage = '';

    this.cdr.detectChanges();
  }

  // ==========================================
  // LOAD DONOR PROFILE
  // ==========================================

  loadProfile(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.donorProfileService
      .getProfile()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data: DonorProfile) => {

          this.donor = data;

          this.isLoading = false;

          this.cdr.detectChanges();

          this.loadReceivedRequests();
          this.loadSentRequests();
        },

        error: (error) => {

          this.isLoading = false;

          if (error.status === 401) {

            this.router.navigate(['/login'], {
              replaceUrl: true
            });

          } else {

            this.errorMessage =
              'Unable to load your profile. Please try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // RECEIVED BLOOD REQUESTS
  // ==========================================

  loadReceivedRequests(): void {

    if (
      !this.donor ||
      this.isLoadingRequests ||
      this.respondingRequestId !== null ||
      this.updatingPermissionRequestId !== null
    ) return;

    const currentDonorId = this.donor.donorId;

    this.isLoadingRequests = true;
    this.requestErrorMessage = '';
    this.requestActionError = '';
    this.contactPermissionError = '';

    this.cdr.detectChanges();

    this.bloodRequestService
      .getReceivedRequests()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isLoadingRequests = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (requests) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.receivedRequests =
            requests.map(request => ({
              ...request,
              shareContact:
                request.status === 'Accepted' &&
                request.shareContact === true
            }));

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.receivedRequests = [];

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.requestErrorMessage =
              'Unable to load received blood requests. Please try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  refreshRequests(): void {

    this.loadReceivedRequests();
  }

  // ==========================================
  // SENT BLOOD REQUESTS
  // ==========================================

  loadSentRequests(): void {

    if (
      !this.donor ||
      this.isLoadingSentRequests ||
      this.contactingRequestId !== null
    ) return;

    const currentDonorId = this.donor.donorId;

    this.isLoadingSentRequests = true;
    this.sentRequestErrorMessage = '';
    this.acceptedContactError = '';

    this.cdr.detectChanges();

    this.bloodRequestService
      .getSentRequests()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isLoadingSentRequests = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (requests) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.sentRequests =
            requests.map(request => ({
              ...request,
              shareContact:
                request.status === 'Accepted' &&
                request.shareContact === true
            }));

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.sentRequests = [];

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.sentRequestErrorMessage =
              'Unable to load sent blood requests. Please try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  refreshSentRequests(): void {

    this.loadSentRequests();
  }

  // ==========================================
  // ACCEPT OR REJECT BLOOD REQUEST
  // ==========================================

  respondToRequest(
    request: ReceivedBloodRequest,
    status: 'Accepted' | 'Rejected'
  ): void {

    if (
      !this.donor ||
      this.isLoadingRequests ||
      this.isProcessing ||
      this.requestActionError ||
      request.status !== 'Pending'
    ) return;

    const confirmed = status === 'Accepted'

      ? confirm(
          'Accept Blood Request\n\n' +
          'Do you agree to accept this blood request and share your phone number with this requester so they can coordinate the blood donation with you?\n\n' +
          'This permission applies only to this request, even if your general phone sharing is disabled.\n\n' +
          'You can disable this permission later.'
        )

      : confirm(
          'Are you sure you want to reject this blood request?'
        );

    if (!confirmed) return;

    const shareContact = status === 'Accepted';

    const donorId = this.donor.donorId;

    this.respondingRequestId = request.requestId;
    this.respondingStatus = status;

    this.requestActionError = '';
    this.contactPermissionError = '';
    this.successMessage = '';

    this.cdr.detectChanges();

    this.bloodRequestService
      .updateRequestStatus(
        request.requestId,
        status,
        shareContact
      )
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.respondingRequestId = null;
          this.respondingStatus = null;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: () => {

          if (
            this.donor?.donorId !== donorId
          ) return;

          this.receivedRequests =
            this.receivedRequests.map(item =>
              item.requestId === request.requestId
                ? { ...item, status, shareContact }
                : item
            );

          this.successMessage =
            status === 'Accepted'

              ? 'Blood request accepted and contact sharing enabled successfully!'

              : 'Blood request rejected successfully!';

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== donorId
          ) return;

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.requestActionError =
              error.status === 409 ||
              error.status === 404

                ? 'Request is unavailable or already responded to. Please refresh requests.'

                : 'Unable to confirm the response. Please refresh requests before trying again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // REQUEST-SPECIFIC CONTACT PERMISSION
  // ==========================================

  toggleRequestContactPermission(
    request: ReceivedBloodRequest,
    event: Event
  ): void {

    const checkbox =
      event.target as HTMLInputElement;

    const currentRequest =
      this.receivedRequests.find(
        item => item.requestId === request.requestId
      );

    const previousPermission =
      currentRequest?.shareContact === true;

    const newPermission = checkbox.checked;

    checkbox.checked = previousPermission;

    if (
      !this.donor ||
      !currentRequest ||
      currentRequest.status !== 'Accepted' ||
      this.isLoadingRequests ||
      this.isProcessing ||
      this.requestActionError ||
      this.contactPermissionError ||
      previousPermission === newPermission
    ) return;

    const confirmed = newPermission

      ? confirm(
          'Enable Contact Sharing\n\n' +
          'Do you agree to share your phone number with the requester of this accepted blood request?\n\n' +
          'Your general phone-sharing preference will remain unchanged.'
        )

      : confirm(
          'Disable Contact Sharing\n\n' +
          'The requester will no longer be able to retrieve your phone number through this blood request.\n\n' +
          'This cannot remove a phone number they have already saved.'
        );

    if (!confirmed) return;

    const currentDonorId = this.donor.donorId;

    this.updatingPermissionRequestId =
      request.requestId;

    this.contactPermissionError = '';
    this.successMessage = '';

    this.cdr.detectChanges();

    this.bloodRequestService
      .updateRequestContactPermission(
        request.requestId,
        newPermission
      )
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.updatingPermissionRequestId = null;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: () => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.receivedRequests =
            this.receivedRequests.map(item =>
              item.requestId === request.requestId

                ? {
                    ...item,
                    shareContact: newPermission
                  }

                : item
            );

          checkbox.checked = newPermission;

          this.successMessage = newPermission

            ? 'Contact sharing enabled for this blood request!'

            : 'Contact sharing disabled for this blood request!';

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          checkbox.checked = previousPermission;

          if (error.status === 401) {

            this.handleExpiredSession();

          } else if (
            error.status === 404 ||
            error.status === 409
          ) {

            this.contactPermissionError =
              'Accepted blood request is unavailable. Please refresh requests.';

          } else if (error.status === 403) {

            this.contactPermissionError =
              'Contact permission update was blocked. Please refresh requests.';

          } else {

            this.contactPermissionError =
              'Unable to confirm contact permission update. Please refresh requests before trying again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // CONTACT ACCEPTED DONOR
  // ==========================================

  contactAcceptedDonor(
    request: SentBloodRequest
  ): void {

    if (
      !this.donor ||
      this.isLoadingSentRequests ||
      this.isProcessing ||
      request.status !== 'Accepted'
    ) return;

    if (request.shareContact !== true) {

      this.acceptedContactError =
        'The donor has not enabled contact sharing for this request.';

      this.cdr.detectChanges();

      return;
    }

    const currentDonorId = this.donor.donorId;

    this.contactingRequestId = request.requestId;
    this.acceptedContactError = '';

    this.cdr.detectChanges();

    this.bloodRequestService
      .getAcceptedRequestContact(request.requestId)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.contactingRequestId = null;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          if (
            !response.phone ||
            !/^[0-9]{10}$/.test(response.phone)
          ) {

            this.acceptedContactError =
              'Donor contact number is unavailable.';

            this.cdr.detectChanges();

            return;
          }

          this.contactingRequestId = null;

          this.cdr.detectChanges();

          window.location.href =
            'tel:' + response.phone;
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          if (error.status === 401) {

            this.handleExpiredSession();

          } else if (error.status === 404) {

            this.sentRequests =
              this.sentRequests.map(item =>
                item.requestId === request.requestId

                  ? { ...item, shareContact: false }

                  : item
              );

            this.acceptedContactError =
              'Contact is unavailable or permission has changed. Please refresh your sent requests.';

          } else if (error.status === 403) {

            this.acceptedContactError =
              'You are not allowed to access this contact.';

          } else {

            this.acceptedContactError =
              'Unable to retrieve donor contact. Please try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // RECEIVED REQUEST COUNTS
  // ==========================================

  get pendingRequestsCount(): number {

    return this.receivedRequests.filter(
      request => request.status === 'Pending'
    ).length;
  }

  get acceptedRequestsCount(): number {

    return this.receivedRequests.filter(
      request => request.status === 'Accepted'
    ).length;
  }

  get rejectedRequestsCount(): number {

    return this.receivedRequests.filter(
      request => request.status === 'Rejected'
    ).length;
  }

  // ==========================================
  // SENT REQUEST COUNTS
  // ==========================================

  get pendingSentRequestsCount(): number {

    return this.sentRequests.filter(
      request => request.status === 'Pending'
    ).length;
  }

  get acceptedSentRequestsCount(): number {

    return this.sentRequests.filter(
      request => request.status === 'Accepted'
    ).length;
  }

  get rejectedSentRequestsCount(): number {

    return this.sentRequests.filter(
      request => request.status === 'Rejected'
    ).length;
  }

  // ==========================================
  // ACTIVE TAB COUNTS
  // ==========================================

  get totalRequestsCount(): number {

    return this.activeTab === 'received'

      ? this.receivedRequests.length

      : this.sentRequests.length;
  }

  get pendingCount(): number {

    return this.activeTab === 'received'

      ? this.pendingRequestsCount

      : this.pendingSentRequestsCount;
  }

  get acceptedCount(): number {

    return this.activeTab === 'received'

      ? this.acceptedRequestsCount

      : this.acceptedSentRequestsCount;
  }

  get rejectedCount(): number {

    return this.activeTab === 'received'

      ? this.rejectedRequestsCount

      : this.rejectedSentRequestsCount;
  }

  // ==========================================
  // SESSION EXPIRY
  // ==========================================

  private handleExpiredSession(): void {

    if (!this.donor) return;

    this.donor = null;

    this.receivedRequests = [];
    this.sentRequests = [];

    this.requestErrorMessage = '';
    this.requestActionError = '';
    this.sentRequestErrorMessage = '';
    this.acceptedContactError = '';
    this.contactPermissionError = '';

    this.errorMessage = '';
    this.successMessage = '';

    alert('Session expired. Please login again.');

    this.router.navigate(['/login'], {
      replaceUrl: true
    });
  }
}