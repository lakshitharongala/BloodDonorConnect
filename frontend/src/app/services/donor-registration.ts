import { API_BASE_URL } from '../config/api.config';

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DonorRegistrationService {

  private apiUrl = `${API_BASE_URL}/register`;

  constructor(private http: HttpClient) {}

  registerDonor(donor: any): Observable<string> {

    const body = new HttpParams()
      .set('fullName', donor.fullName)
      .set('email', donor.email)
      .set('password', donor.password)
      .set('phone', donor.phone)
      .set('bloodGroup', donor.bloodGroup)
      .set('city', donor.city)
      .set('address', donor.address)
      .set('availability', String(donor.availability));

    return this.http.post(this.apiUrl, body, {
      responseType: 'text'
    });
  }
}
