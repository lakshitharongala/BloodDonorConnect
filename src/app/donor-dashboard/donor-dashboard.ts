import {
  Component,
  OnInit,
  ChangeDetectorRef,
  DestroyRef,
  inject
} from '@angular/core';

import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  DonorProfile,
  DonorProfileService,
  UpdateDonorProfile
} from '../services/donor-profile';

import { finalize, timeout } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-donor-dashboard',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './donor-dashboard.html',
  styleUrl: './donor-dashboard.css'
})
export class DonorDashboard implements OnInit {

  donor: DonorProfile | null = null;

  isLoading = true;
  isUpdating = false;
  isUpdatingContact = false;
  isEditing = false;
  isSaving = false;
  isLoggingOut = false;

  errorMessage = '';
  successMessage = '';

  // Live location sharing
  isUpdatingLocation = false;
  isTrackingLocation = false;

  locationErrorMessage = '';
  locationSuccessMessage = '';

  private locationWatchId: number | null = null;
  private lastLocationUpdate = 0;
  private trackingGeneration = 0;
  private pendingLocationDisable = false;

  private destroyRef = inject(DestroyRef);

  bloodGroups = [
    'A+', 'A-', 'B+', 'B-',
    'AB+', 'AB-', 'O+', 'O-'
  ];

  editProfile: UpdateDonorProfile = {
    fullName: '',
    phone: '',
    bloodGroup: '',
    city: '',
    address: ''
  };

  constructor(
    private donorProfileService: DonorProfileService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.destroyRef.onDestroy(() => {
      this.stopLocationTracking();
    });

    this.loadProfile();
  }

  // ==========================================
  // BACK TO HOME
  // ==========================================

  goToHome(): void {

    if (
      this.isSaving ||
      this.isUpdating ||
      this.isUpdatingContact ||
      this.isUpdatingLocation ||
      this.isLoggingOut
    ) return;

    if (
      this.isTrackingLocation ||
      this.donor?.liveLocationEnabled ||
      this.pendingLocationDisable
    ) {

      alert(
        'Please disable live location sharing before leaving the dashboard.'
      );

      return;
    }

    if (this.isEditing) {

      const confirmed = confirm(
        'Leave the dashboard without saving your changes?'
      );

      if (!confirmed) return;
    }

    this.router.navigate(['/']);
  }

  // ==========================================
  // LOAD DONOR PROFILE
  // ==========================================

  loadProfile(): void {

    this.donorProfileService
      .getProfile()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data: DonorProfile) => {

          this.donor = {
            ...data,
            sharePhone: data.sharePhone === true,
            liveLocationEnabled:
              data.liveLocationEnabled === true,
            locationUpdatedAt:
              data.locationUpdatedAt ?? null
          };

          this.isLoading = false;

          this.cdr.detectChanges();

          // Do not restart GPS without explicit consent.
          // Clear any previous saved sharing state.
          if (this.donor.liveLocationEnabled) {

            this.disableLiveLocation();
          }
        },

        error: (error) => {

          this.isLoading = false;

          if (error.status === 401) {

            this.router.navigate(['/login'], {
              replaceUrl: true
            });

          } else {

            this.errorMessage =
              'Unable to load donor profile.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // LIVE LOCATION SHARING
  // ==========================================

  toggleLiveLocation(event: Event): void {

    const checkbox =
      event.target as HTMLInputElement;

    const newPreference = checkbox.checked;

    checkbox.checked =
      this.donor?.liveLocationEnabled === true ||
      this.isTrackingLocation ||
      this.pendingLocationDisable;

    if (
      !this.donor ||
      this.isLoggingOut ||
      this.isSaving ||
      this.isEditing
    ) return;

    // Allow tracking to be stopped during an update
    if (!newPreference) {

      this.disableLiveLocation();

      return;
    }

    if (
      this.isUpdatingLocation ||
      this.isTrackingLocation ||
      this.pendingLocationDisable ||
      this.donor.liveLocationEnabled
    ) return;

    this.locationErrorMessage = '';
    this.locationSuccessMessage = '';

    if (!window.isSecureContext) {

      this.locationErrorMessage =
        'Live location requires a secure connection.';

      this.cdr.detectChanges();

      return;
    }

    if (!navigator.geolocation) {

      this.locationErrorMessage =
        'Geolocation is not supported by your browser.';

      this.cdr.detectChanges();

      return;
    }

    const confirmed = confirm(
      'Enable Live Location Sharing\n\n' +
      'Do you agree to share your current location while this dashboard is active?\n\n' +
      'Nearby users will be able to find you using approximate distance.\n\n' +
      'Your exact coordinates will not be displayed to other users.\n\n' +
      'You can disable location sharing at any time.'
    );

    if (!confirmed) return;

    this.startLocationTracking();
  }

  // Start watching donor location
  private startLocationTracking(): void {

    if (
      !this.donor ||
      this.isTrackingLocation ||
      this.isLoggingOut
    ) return;

    this.isTrackingLocation = true;
    this.lastLocationUpdate = 0;

    this.locationErrorMessage = '';
    this.locationSuccessMessage = '';

    const generation = ++this.trackingGeneration;

    this.cdr.detectChanges();

    try {

      this.locationWatchId =
        navigator.geolocation.watchPosition(

          (position: GeolocationPosition) => {

            if (
              this.destroyRef.destroyed ||
              !this.isTrackingLocation ||
              generation !== this.trackingGeneration
            ) return;

            this.sendLiveLocation(
              position.coords.latitude,
              position.coords.longitude
            );
          },

          (error: GeolocationPositionError) => {

            if (
              this.destroyRef.destroyed ||
              generation !== this.trackingGeneration
            ) return;

            this.handleLocationError(error);
          },

          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
          }
        );

    } catch (error) {

      this.stopLocationTracking();

      this.locationErrorMessage =
        'Unable to start location tracking.';

      this.cdr.detectChanges();
    }
  }

  // Send coordinates to backend
  private sendLiveLocation(
    latitude: number,
    longitude: number
  ): void {

    if (
      !this.donor ||
      !this.isTrackingLocation ||
      this.isUpdatingLocation ||
      this.isLoggingOut ||
      this.pendingLocationDisable
    ) return;

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {

      this.locationErrorMessage =
        'Invalid location coordinates received.';

      this.disableLiveLocation();

      return;
    }

    const currentTime = Date.now();

    if (
      this.lastLocationUpdate !== 0 &&
      currentTime - this.lastLocationUpdate < 15000
    ) return;

    const currentDonorId = this.donor.donorId;

    this.lastLocationUpdate = currentTime;
    this.isUpdatingLocation = true;

    this.cdr.detectChanges();

    this.donorProfileService
      .updateLiveLocation(latitude, longitude)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isUpdatingLocation = false;

          if (!this.destroyRef.destroyed) {

            if (
              this.pendingLocationDisable &&
              this.donor
            ) {

              this.performLocationDisable();
            }

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: () => {

          if (
            !this.donor ||
            this.donor.donorId !== currentDonorId
          ) return;

          this.donor = {
            ...this.donor,
            liveLocationEnabled: true,
            locationUpdatedAt:
              new Date().toISOString()
          };

          if (this.pendingLocationDisable) return;

          this.locationErrorMessage = '';

          this.locationSuccessMessage =
            'Live location sharing is active!';

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          this.stopLocationTracking();

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.locationErrorMessage =
              'Unable to confirm location update. Tracking has stopped.';

            this.pendingLocationDisable = true;
          }

          this.cdr.detectChanges();
        }
      });
  }

  // Stop browser GPS tracking
  private stopLocationTracking(): void {

    this.trackingGeneration++;

    if (
      this.locationWatchId !== null &&
      navigator.geolocation
    ) {

      navigator.geolocation.clearWatch(
        this.locationWatchId
      );
    }

    this.locationWatchId = null;
    this.isTrackingLocation = false;
    this.lastLocationUpdate = 0;
  }

  // Disable live location sharing
  disableLiveLocation(): void {

    this.stopLocationTracking();

    this.locationSuccessMessage = '';

    if (!this.donor) return;

    this.pendingLocationDisable = true;

    if (this.isUpdatingLocation) {

      this.cdr.detectChanges();

      return;
    }

    this.performLocationDisable();
  }

  // Clear saved coordinates
  private performLocationDisable(): void {

    if (
      !this.donor ||
      this.isUpdatingLocation
    ) return;

    const currentDonorId = this.donor.donorId;

    this.pendingLocationDisable = false;
    this.isUpdatingLocation = true;

    this.cdr.detectChanges();

    this.donorProfileService
      .disableLiveLocation()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isUpdatingLocation = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: () => {

          if (
            !this.donor ||
            this.donor.donorId !== currentDonorId
          ) return;

          this.pendingLocationDisable = false;

          this.donor = {
            ...this.donor,
            liveLocationEnabled: false,
            locationUpdatedAt: null
          };

          this.locationSuccessMessage =
            'Live location sharing disabled successfully!';

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.pendingLocationDisable = true;

            this.locationErrorMessage =
              'GPS tracking stopped, but saved location removal could not be confirmed. Please retry disabling location sharing.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // Handle browser location errors
  private handleLocationError(
    error: GeolocationPositionError
  ): void {

    switch (error.code) {

      case 1:

        this.locationErrorMessage =
          'Location permission denied. Please allow location access in your browser.';

        break;

      case 2:

        this.locationErrorMessage =
          'Your current location is unavailable.';

        break;

      case 3:

        this.locationErrorMessage =
          'Location request timed out. Please try again.';

        break;

      default:

        this.locationErrorMessage =
          'Unable to access your current location.';
    }

    this.disableLiveLocation();

    this.cdr.detectChanges();
  }

  // Location switch status
  get liveLocationSwitchChecked(): boolean {

    return (
      this.isTrackingLocation ||
      this.donor?.liveLocationEnabled === true ||
      this.pendingLocationDisable
    );
  }

  // Format last location update time
  get lastLocationUpdatedText(): string {

    if (!this.donor?.locationUpdatedAt) {

      return 'Not updated yet';
    }

    const date = new Date(
      this.donor.locationUpdatedAt
    );

    if (Number.isNaN(date.getTime())) {

      return 'Unavailable';
    }

    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  // ==========================================
  // DONATION AVAILABILITY
  // ==========================================

  toggleAvailability(event: Event): void {

    const checkbox =
      event.target as HTMLInputElement;

    if (
      !this.donor ||
      this.isUpdating ||
      this.isLoggingOut
    ) {

      checkbox.checked =
        this.donor?.availability ?? false;

      return;
    }

    const previousAvailability =
      this.donor.availability;

    const newAvailability = checkbox.checked;

    const currentDonorId = this.donor.donorId;

    this.isUpdating = true;
    this.errorMessage = '';

    this.donor = {
      ...this.donor,
      availability: newAvailability
    };

    this.cdr.detectChanges();

    this.donorProfileService
      .updateAvailability(newAvailability)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isUpdating = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          console.log(response);
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          if (this.donor) {

            this.donor = {
              ...this.donor,
              availability: previousAvailability
            };
          }

          checkbox.checked = previousAvailability;

          console.error(
            'Availability update failed:',
            error
          );

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.errorMessage =
              'Unable to confirm availability update. Please refresh and try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // GENERAL CONTACT PREFERENCE
  // ==========================================

  toggleContactPreference(event: Event): void {

    const checkbox =
      event.target as HTMLInputElement;

    if (
      !this.donor ||
      this.isUpdatingContact ||
      this.isLoggingOut ||
      this.isSaving ||
      this.isEditing
    ) {

      checkbox.checked =
        this.donor?.sharePhone ?? false;

      return;
    }

    const previousPreference =
      this.donor.sharePhone;

    const newPreference = checkbox.checked;

    const currentDonorId = this.donor.donorId;

    if (newPreference) {

      const confirmed = confirm(
        'Do you agree to share your phone number with eligible logged-in users searching for blood donors?\n\n' +
        'This setting is separate from contact permissions for accepted blood requests.'
      );

      if (!confirmed) {

        checkbox.checked = previousPreference;

        return;
      }
    }

    this.isUpdatingContact = true;
    this.errorMessage = '';
    this.successMessage = '';

    checkbox.checked = previousPreference;

    this.cdr.detectChanges();

    this.donorProfileService
      .updateContactPreference(newPreference)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isUpdatingContact = false;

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

          console.log(
            'Contact preference response:',
            response
          );

          if (this.donor) {

            this.donor = {
              ...this.donor,
              sharePhone: newPreference
            };
          }

          checkbox.checked = newPreference;

          this.successMessage = newPreference

            ? 'Phone number sharing enabled for donor search!'

            : 'Phone number sharing disabled for donor search!';

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          checkbox.checked = previousPreference;

          console.error(
            'Contact preference update failed:',
            error
          );

          if (error.status === 401) {

            this.handleExpiredSession();

          } else {

            this.errorMessage =
              'Unable to confirm contact preference update. Please refresh to check your saved preference.';
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // EDIT DONOR PROFILE
  // ==========================================

  startEditing(): void {

    if (
      !this.donor ||
      this.isSaving ||
      this.isUpdatingContact ||
      this.isLoggingOut
    ) return;

    this.editProfile = {
      fullName: this.donor.fullName,
      phone: this.donor.phone,
      bloodGroup: this.donor.bloodGroup,
      city: this.donor.city,
      address: this.donor.address
    };

    this.isEditing = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();
  }

  // Cancel editing
  cancelEditing(): void {

    if (
      this.isSaving ||
      this.isLoggingOut
    ) return;

    this.isEditing = false;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();
  }

  // Save updated profile
  saveProfile(): void {

    console.log('Save Profile button clicked');

    if (
      !this.donor ||
      this.isSaving ||
      this.isUpdatingContact ||
      this.isLoggingOut
    ) return;

    const currentDonorId = this.donor.donorId;

    this.errorMessage = '';
    this.successMessage = '';

    const profile: UpdateDonorProfile = {

      fullName:
        (this.editProfile.fullName ?? '').trim(),

      phone:
        (this.editProfile.phone ?? '').trim(),

      bloodGroup:
        (this.editProfile.bloodGroup ?? '').trim(),

      city:
        (this.editProfile.city ?? '').trim(),

      address:
        (this.editProfile.address ?? '').trim()
    };

    if (
      !profile.fullName ||
      !profile.phone ||
      !profile.bloodGroup ||
      !profile.city ||
      !profile.address
    ) {

      alert('Please fill in all fields.');

      return;
    }

    if (!/^[0-9]{10}$/.test(profile.phone)) {

      alert(
        'Please enter a valid 10-digit phone number.'
      );

      return;
    }

    if (
      !this.bloodGroups.includes(
        profile.bloodGroup
      )
    ) {

      alert('Please select a valid blood group.');

      return;
    }

    if (
      profile.fullName.length > 100 ||
      profile.city.length > 100 ||
      profile.address.length > 1000
    ) {

      alert(
        'Profile details exceed the allowed length.'
      );

      return;
    }

    this.isSaving = true;

    this.cdr.detectChanges();

    this.donorProfileService
      .updateProfile(profile)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isSaving = false;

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

          console.log(
            'Profile update response:',
            response
          );

          if (this.donor) {

            this.donor = {
              ...this.donor,
              ...profile
            };
          }

          this.isEditing = false;

          this.successMessage =
            'Profile updated successfully!';

          this.cdr.detectChanges();

          alert('Profile updated successfully!');
        },

        error: (error) => {

          if (
            this.donor?.donorId !== currentDonorId
          ) return;

          console.error(
            'Profile update failed:',
            error
          );

          if (error.status === 401) {

            this.handleExpiredSession();

          } else if (error.status === 404) {

            alert('Profile update API not found.');

          } else if (error.status === 403) {

            alert('Profile update request blocked.');

          } else if (error.status === 400) {

            alert(
              typeof error.error === 'string'
                ? error.error
                : 'Invalid profile details.'
            );

          } else if (error.status === 500) {

            alert('Backend or database error.');

          } else {

            alert(
              'Unable to confirm profile update. Please refresh and try again.'
            );
          }

          this.cdr.detectChanges();
        }
      });
  }

  // ==========================================
  // SESSION EXPIRY
  // ==========================================

  private handleExpiredSession(): void {

    if (!this.donor) return;

    this.stopLocationTracking();

    this.pendingLocationDisable = false;
    this.locationErrorMessage = '';
    this.locationSuccessMessage = '';

    this.donor = null;
    this.isEditing = false;

    this.errorMessage = '';
    this.successMessage = '';

    this.editProfile = {
      fullName: '',
      phone: '',
      bloodGroup: '',
      city: '',
      address: ''
    };

    alert('Session expired. Please login again.');

    this.router.navigate(['/login'], {
      replaceUrl: true
    });
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {

    if (
      this.isLoggingOut ||
      this.isSaving ||
      this.isUpdating ||
      this.isUpdatingContact ||
      this.isUpdatingLocation ||
      this.isLoading
    ) return;

    if (
      this.isTrackingLocation ||
      this.donor?.liveLocationEnabled ||
      this.pendingLocationDisable
    ) {

      alert(
        'Please disable live location sharing before logging out.'
      );

      return;
    }

    this.stopLocationTracking();

    this.isLoggingOut = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();

    this.donorProfileService
      .logout()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isLoggingOut = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          console.log(
            'Logout response:',
            response
          );

          this.donor = null;
          this.isEditing = false;

          this.locationErrorMessage = '';
          this.locationSuccessMessage = '';

          this.editProfile = {
            fullName: '',
            phone: '',
            bloodGroup: '',
            city: '',
            address: ''
          };

          this.cdr.detectChanges();

          this.router.navigate(['/'], {
            replaceUrl: true
          });
        },

        error: (error) => {

          console.error(
            'Logout failed:',
            error
          );

          this.errorMessage =
            'Unable to confirm logout. Please try again.';

          this.cdr.detectChanges();

          alert(this.errorMessage);
        }
      });
  }
}