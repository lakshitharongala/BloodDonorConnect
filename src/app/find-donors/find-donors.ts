
import {
  Component,
  ChangeDetectorRef,
  DestroyRef,
  inject
} from '@angular/core';

import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

import {
  FindDonorsService,
  DonorSearchResult
} from '../services/find-donors';

import {
  BloodRequestService,
  BloodRequestData
} from '../services/blood-request';

import { finalize, timeout } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { City, State } from 'country-state-city';

interface LocationResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
}

interface CitySuggestion {
  name: string;
  state: string;
}

@Component({
  selector: 'app-find-donors',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './find-donors.html',
  styleUrl: './find-donors.css'
})
export class FindDonors {

  bloodGroup = '';

  // City autocomplete

  citySuggestions: CitySuggestion[] = [];

  showCitySuggestions = false;

  private indianCities =
    City.getCitiesOfCountry('IN') || [];

  private indianStates = new Map(
    State.getStatesOfCountry('IN').map(
      state => [state.isoCode, state.name]
    )
  );

  private cityValue = '';
  private detectedSearchCity = '';

  get city(): string {
    return this.cityValue;
  }

  set city(value: string) {

    if (value !== this.cityValue) {
      this.detectedSearchCity = '';
      this.locationErrorMessage = '';
    }

    this.cityValue = value;
  }

  donors: DonorSearchResult[] = [];

  isSearching = false;
  hasSearched = false;
  errorMessage = '';

  // Automatic location detection

  isDetectingLocation = false;
  locationErrorMessage = '';

  // Retained for compatibility with existing HTML

  locationSuccessMessage = '';

  // Donor contact status

  contactingDonorId: number | null = null;
  contactErrorMessage = '';

  // Blood request status

  showRequestForm = false;
  isSendingRequest = false;

  requestErrorMessage = '';
  requestSuccessMessage = '';

  selectedRequestDonor: DonorSearchResult | null = null;

  minDate = this.getTodayDate();

  requestForm: BloodRequestData = {
    donorId: 0,
    bloodGroup: '',
    hospitalName: '',
    city: '',
    unitsRequired: 1,
    requiredDate: '',
    message: ''
  };

  private destroyRef = inject(DestroyRef);

  constructor(
    private findDonorsService: FindDonorsService,
    private bloodRequestService: BloodRequestService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private http: HttpClient
  ) {}


  // ==========================================
  // CITY AUTOCOMPLETE
  // ==========================================

  onCityInput(value: string): void {

    this.city = value;

    this.donors = [];
    this.hasSearched = false;
    this.errorMessage = '';
    this.contactErrorMessage = '';

    this.updateCitySuggestions(value);

  }


  // ==========================================
  // FILTER CITY SUGGESTIONS
  // ==========================================

  private updateCitySuggestions(value: string): void {

    const query = value.trim().toLowerCase();

    this.citySuggestions = [];
    this.showCitySuggestions = false;

    if (query.length < 2) {
      return;
    }

    const uniqueCities = new Set<string>();

    for (const city of this.indianCities) {

      if (!city.name.toLowerCase().startsWith(query)) {
        continue;
      }

      const stateName =
        this.indianStates.get(city.stateCode) || '';

      const key =
        `${city.name},${stateName}`.toLowerCase();

      if (uniqueCities.has(key)) {
        continue;
      }

      uniqueCities.add(key);

      this.citySuggestions.push({
        name: city.name,
        state: stateName
      });

      if (this.citySuggestions.length >= 8) {
        break;
      }

    }

    this.showCitySuggestions =
      this.citySuggestions.length > 0;

  }


  // ==========================================
  // OPEN CITY SUGGESTIONS
  // ==========================================

  openCitySuggestions(): void {

    if (
      this.isSearching ||
      this.isDetectingLocation ||
      this.contactingDonorId !== null ||
      this.showRequestForm ||
      this.isSendingRequest
    ) {
      return;
    }

    this.updateCitySuggestions(this.city);

  }


  // ==========================================
  // SELECT CITY FROM DROPDOWN
  // ==========================================

  selectCity(suggestion: CitySuggestion): void {

    if (
      this.isSearching ||
      this.isDetectingLocation ||
      this.contactingDonorId !== null ||
      this.showRequestForm ||
      this.isSendingRequest
    ) {
      return;
    }

    // Display selected city in the input

    this.city = suggestion.name;

    // Store city name for backend search

    this.detectedSearchCity = suggestion.name;

    // Close suggestions dropdown

    this.closeCitySuggestions();

    // Clear previous search results

    this.donors = [];
    this.hasSearched = false;
    this.errorMessage = '';
    this.contactErrorMessage = '';
    this.locationErrorMessage = '';

  }


  // ==========================================
  // CLOSE CITY SUGGESTIONS
  // ==========================================

  closeCitySuggestions(): void {

    this.showCitySuggestions = false;
    this.citySuggestions = [];

  }


  // ==========================================
  // AUTOMATIC LOCATION DETECTION
  // ==========================================

  useMyLocation(): void {

    if (
      this.isDetectingLocation ||
      this.isSearching ||
      this.contactingDonorId !== null ||
      this.isSendingRequest ||
      this.showRequestForm
    ) return;

    this.closeCitySuggestions();

    this.locationErrorMessage = '';
    this.locationSuccessMessage = '';
    this.errorMessage = '';

    if (!window.isSecureContext) {

      this.locationErrorMessage =
        'Location access requires a secure connection.';

      this.cdr.detectChanges();
      return;
    }

    if (!navigator.geolocation) {

      this.locationErrorMessage =
        'Your browser does not support location detection.';

      this.cdr.detectChanges();
      return;
    }

    const confirmed = confirm(
      'Allow location detection?\n\n' +
      'Your current coordinates will be sent to a location service to identify your city and locality.'
    );

    if (!confirmed) return;

    const previousCity = this.city;

    this.isDetectingLocation = true;

    this.cdr.detectChanges();

    navigator.geolocation.getCurrentPosition(

      (position: GeolocationPosition) => {

        if (this.destroyRef.destroyed) return;

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        this.detectCity(
          latitude,
          longitude,
          previousCity
        );
      },

      (error: GeolocationPositionError) => {

        if (this.destroyRef.destroyed) return;

        this.isDetectingLocation = false;

        switch (error.code) {

          case 1:

            this.locationErrorMessage =
              'Location permission denied. Please allow location access in your browser.';

            break;

          case 2:

            this.locationErrorMessage =
              'Unable to detect your current location.';

            break;

          case 3:

            this.locationErrorMessage =
              'Location detection timed out. Please try again.';

            break;

          default:

            this.locationErrorMessage =
              'Unable to access your location.';
        }

        this.cdr.detectChanges();
      },

      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  }


  // ==========================================
  // DETECT CITY AND LOCALITY
  // ==========================================

  private detectCity(
    latitude: number,
    longitude: number,
    previousCity: string
  ): void {

    const url =
      'https://api.bigdatacloud.net/data/reverse-geocode-client';

    const params = new HttpParams()
      .set('latitude', String(latitude))
      .set('longitude', String(longitude))
      .set('localityLanguage', 'en');

    this.http
      .get<LocationResponse>(url, { params })
      .pipe(
        timeout(15000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isDetectingLocation = false;

          if (!this.destroyRef.destroyed) {
            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          const detectedCity =
            response.city?.trim() ||
            response.locality?.trim() ||
            '';

          const detectedLocality =
            response.locality?.trim() || '';

          if (!detectedCity) {

            this.locationErrorMessage =
              'City could not be detected. Please enter your city manually.';

            return;
          }

          // Combine locality and city
          // Avoid duplicate names

          const detectedLocation =
            detectedLocality &&
            detectedLocality.toLowerCase() !==
              detectedCity.toLowerCase()

              ? `${detectedLocality}, ${detectedCity}`

              : detectedCity;

          // Preserve manually entered city

          if (this.city !== previousCity) {
            return;
          }

          // Display locality and city in the input

          this.city = detectedLocation;

          // Store actual city for backend search

          this.detectedSearchCity = detectedCity;

          this.closeCitySuggestions();

          // Clear previous search results

          this.donors = [];
          this.hasSearched = false;

          this.locationErrorMessage = '';

          // No green location success message

          this.locationSuccessMessage = '';

          this.cdr.detectChanges();
        },

        error: () => {

          this.locationErrorMessage =
            'Unable to identify your city. Please try again or enter your city manually.';

          this.cdr.detectChanges();
        }
      });
  }


  // ==========================================
  // GET SEARCH CITY
  // ==========================================

  private getSearchCity(): string {

    // Automatically detected or selected city

    if (this.detectedSearchCity) {
      return this.detectedSearchCity;
    }

    // Manually entered city

    return this.city.trim();
  }


  // ==========================================
  // GET TODAY'S DATE
  // ==========================================

  private getTodayDate(): string {

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const year =
      parts.find(p => p.type === 'year')?.value;

    const month =
      parts.find(p => p.type === 'month')?.value;

    const day =
      parts.find(p => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }


  // ==========================================
  // SEARCH AVAILABLE DONORS
  // ==========================================

  searchDonors(): void {

    if (
      this.isSearching ||
      this.isDetectingLocation ||
      this.contactingDonorId !== null ||
      this.isSendingRequest ||
      this.showRequestForm
    ) {
      return;
    }

    this.closeCitySuggestions();

    this.errorMessage = '';
    this.contactErrorMessage = '';
    this.requestSuccessMessage = '';
    this.requestErrorMessage = '';

    const searchCity = this.getSearchCity();

    if (!this.bloodGroup || !searchCity) {

      alert(
        'Please select a blood group and enter your city.'
      );

      return;
    }

    this.isSearching = true;
    this.hasSearched = false;
    this.donors = [];

    this.cdr.detectChanges();

    this.findDonorsService
      .searchDonors(this.bloodGroup, searchCity)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isSearching = false;

          if (!this.destroyRef.destroyed) {
            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          this.donors = response;
          this.hasSearched = true;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Donor search failed:',
            error
          );

          this.errorMessage =
            'Unable to search donors. Please try again.';

          this.cdr.detectChanges();
        }
      });
  }


  // ==========================================
  // CALL DONOR
  // ==========================================

  contactDonor(donor: DonorSearchResult): void {

    if (
      this.contactingDonorId !== null ||
      this.isSearching ||
      this.isDetectingLocation ||
      this.isSendingRequest ||
      this.showRequestForm
    ) {
      return;
    }

    this.closeCitySuggestions();

    this.contactErrorMessage = '';

    if (!donor.availability) {

      this.contactErrorMessage =
        'This donor is currently unavailable.';

      return;
    }

    if (!donor.sharePhone) {

      this.contactErrorMessage =
        'This donor has kept their phone number private.';

      return;
    }

    this.contactingDonorId = donor.donorId;

    this.cdr.detectChanges();

    this.findDonorsService
      .getDonorContact(donor.donorId)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.contactingDonorId = null;

          if (!this.destroyRef.destroyed) {
            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: (response) => {

          if (
            typeof response.phone !== 'string' ||
            !/^[0-9]{10}$/.test(response.phone)
          ) {

            this.contactErrorMessage =
              'Donor contact number is unavailable.';

            this.cdr.detectChanges();

            return;
          }

          this.contactingDonorId = null;

          this.cdr.detectChanges();

          window.location.href =
            'tel:' + response.phone;
        },

        error: (error) => {

          if (error.status === 401) {

            const confirmed = confirm(
              'Please login to contact blood donors. Do you want to login now?'
            );

            if (confirmed) {

              this.router.navigate(['/login']);

            } else {

              this.contactErrorMessage =
                'Please login to contact blood donors.';
            }

          } else if (error.status === 404) {

            this.contactErrorMessage =
              'This donor is unavailable or has disabled phone sharing. Please search again.';

          } else if (error.status === 403) {

            this.contactErrorMessage =
              'Contact request is not allowed.';

          } else {

            this.contactErrorMessage =
              'Unable to contact donor. Please try again.';
          }

          this.cdr.detectChanges();
        }
      });
  }


  // ==========================================
  // OPEN BLOOD REQUEST FORM
  // ==========================================

  openRequestForm(donor: DonorSearchResult): void {

    if (
      this.isSearching ||
      this.isDetectingLocation ||
      this.contactingDonorId !== null ||
      this.isSendingRequest ||
      this.showRequestForm
    ) {
      return;
    }

    this.closeCitySuggestions();

    this.requestErrorMessage = '';
    this.requestSuccessMessage = '';
    this.contactErrorMessage = '';

    if (!donor.availability) {

      this.requestErrorMessage =
        'This donor is currently unavailable.';

      return;
    }

    this.selectedRequestDonor = donor;

    this.minDate = this.getTodayDate();

    this.requestForm = {
      donorId: donor.donorId,
      bloodGroup: donor.bloodGroup,
      hospitalName: '',
      city: donor.city,
      unitsRequired: 1,
      requiredDate: '',
      message: ''
    };

    this.showRequestForm = true;

    this.cdr.detectChanges();
  }


  // ==========================================
  // CLOSE BLOOD REQUEST FORM
  // ==========================================

  closeRequestForm(): void {

    if (this.isSendingRequest) {
      return;
    }

    this.showRequestForm = false;
    this.selectedRequestDonor = null;
    this.requestErrorMessage = '';

    this.resetRequestForm();

    this.cdr.detectChanges();
  }


  // ==========================================
  // RESET BLOOD REQUEST FORM
  // ==========================================

  private resetRequestForm(): void {

    this.requestForm = {
      donorId: 0,
      bloodGroup: '',
      hospitalName: '',
      city: '',
      unitsRequired: 1,
      requiredDate: '',
      message: ''
    };
  }


  // ==========================================
  // SUBMIT BLOOD REQUEST
  // ==========================================

  submitBloodRequest(): void {

    if (
      this.isSendingRequest ||
      !this.selectedRequestDonor ||
      !this.showRequestForm
    ) {
      return;
    }

    this.requestErrorMessage = '';
    this.requestSuccessMessage = '';

    this.minDate = this.getTodayDate();

    const hospitalName =
      (this.requestForm.hospitalName || '').trim();

    const city =
      (this.requestForm.city || '').trim();

    const message =
      (this.requestForm.message || '').trim();

    const unitsRequired =
      Number(this.requestForm.unitsRequired);

    const requiredDate =
      this.requestForm.requiredDate;

    // Validate required fields

    if (
      !hospitalName ||
      !city ||
      !requiredDate
    ) {

      this.requestErrorMessage =
        'Please fill all required fields.';

      return;
    }

    // Validate blood units

    if (
      !Number.isInteger(unitsRequired) ||
      unitsRequired <= 0 ||
      unitsRequired > 2147483647
    ) {

      this.requestErrorMessage =
        'Please enter a valid number of blood units.';

      return;
    }

    // Validate required date

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(requiredDate) ||
      requiredDate < this.minDate
    ) {

      this.requestErrorMessage =
        'Please select today or a future date.';

      return;
    }

    // Validate field lengths

    if (
      hospitalName.length > 150 ||
      city.length > 100 ||
      message.length > 1000
    ) {

      this.requestErrorMessage =
        'Please check the length of your request details.';

      return;
    }

    const requestData: BloodRequestData = {

      donorId: this.selectedRequestDonor.donorId,
      bloodGroup: this.selectedRequestDonor.bloodGroup,
      hospitalName: hospitalName,
      city: city,
      unitsRequired: unitsRequired,
      requiredDate: requiredDate,
      message: message
    };

    this.isSendingRequest = true;

    this.cdr.detectChanges();

    this.bloodRequestService
      .sendBloodRequest(requestData)
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isSendingRequest = false;

          if (!this.destroyRef.destroyed) {
            this.cdr.detectChanges();
          }
        })
      )
      .subscribe({

        next: () => {

          this.requestSuccessMessage =
            'Blood request sent successfully!';

          this.showRequestForm = false;
          this.selectedRequestDonor = null;

          this.resetRequestForm();

          this.cdr.detectChanges();
        },

        error: (error) => {

          if (error.status === 401) {

            const confirmed = confirm(
              'Please login to send a blood request. Do you want to login now?'
            );

            if (confirmed) {

              this.router.navigate(['/login']);

            } else {

              this.requestErrorMessage =
                'Please login to send a blood request.';
            }

          } else if (error.status === 400) {

            this.requestErrorMessage =
              typeof error.error === 'string'
                ? error.error
                : 'Please check your blood request details.';

          } else if (error.status === 404) {

            this.requestErrorMessage =
              'This donor is unavailable or blood group does not match.';

          } else if (error.status === 403) {

            this.requestErrorMessage =
              'Blood request is not allowed.';

          } else {

            this.requestErrorMessage =
              'Unable to confirm request submission. Please check your requests before trying again.';
          }

          this.cdr.detectChanges();
        }
      });
  }
}
