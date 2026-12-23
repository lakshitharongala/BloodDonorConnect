import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DonorProfile {
  donorId: number;
  fullName: string;
  email: string;
  phone: string;
  bloodGroup: string;
  city: string;
  address: string;
  availability: boolean;
  sharePhone: boolean;
  liveLocationEnabled: boolean;
  locationUpdatedAt: string | null;
}

export interface UpdateDonorProfile {
  fullName: string;
  phone: string;
  bloodGroup: string;
  city: string;
  address: string;
}

@Injectable({
  providedIn: 'root'
})
export class DonorProfileService {

  private apiUrl =
    'http://localhost:8081/BloodDonorConnect/profile';

  private availabilityUrl =
    'http://localhost:8081/BloodDonorConnect/availability';

  private updateProfileUrl =
    'http://localhost:8081/BloodDonorConnect/update-profile';

  private contactPreferenceUrl =
    'http://localhost:8081/BloodDonorConnect/contact-preference';

  private liveLocationUrl =
    'http://localhost:8081/BloodDonorConnect/update-live-location';

  private logoutUrl =
    'http://localhost:8081/BloodDonorConnect/logout';

  constructor(private http: HttpClient) {}

  // Get donor profile
  getProfile(): Observable<DonorProfile> {

    return this.http.get<DonorProfile>(
      this.apiUrl,
      {
        withCredentials: true
      }
    );
  }

  // Update donation availability
  updateAvailability(
    availability: boolean
  ): Observable<string> {

    const body = new HttpParams()
      .set('availability', String(availability));

    return this.http.post(
      this.availabilityUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }

  // Update donor profile
  updateProfile(
    profile: UpdateDonorProfile
  ): Observable<string> {

    const body = new HttpParams()
      .set('fullName', profile.fullName)
      .set('phone', profile.phone)
      .set('bloodGroup', profile.bloodGroup)
      .set('city', profile.city)
      .set('address', profile.address);

    return this.http.post(
      this.updateProfileUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }

  // Update contact preference
  updateContactPreference(
    sharePhone: boolean
  ): Observable<string> {

    const body = new HttpParams()
      .set('sharePhone', String(sharePhone));

    return this.http.post(
      this.contactPreferenceUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }

  // Enable and update live location
  updateLiveLocation(
    latitude: number,
    longitude: number
  ): Observable<string> {

    const body = new HttpParams()
      .set('liveLocationEnabled', 'true')
      .set('latitude', String(latitude))
      .set('longitude', String(longitude));

    return this.http.post(
      this.liveLocationUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }

  // Disable live location sharing
  disableLiveLocation(): Observable<string> {

    const body = new HttpParams()
      .set('liveLocationEnabled', 'false');

    return this.http.post(
      this.liveLocationUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }

  // Logout donor
  logout(): Observable<string> {

    const body = new HttpParams();

    return this.http.post(
      this.logoutUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }
}