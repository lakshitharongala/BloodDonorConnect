import { API_BASE_URL } from '../config/api.config';

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DonorSearchResult {
  donorId: number;
  bloodGroup: string;
  city: string;
  availability: boolean;
  sharePhone: boolean;
}

export interface DonorContact {
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class FindDonorsService {

  private apiUrl =
    `${API_BASE_URL}/find-donors`;

  private contactUrl =
    `${API_BASE_URL}/donor-contact`;

  constructor(private http: HttpClient) {}

  // Search available donors
  searchDonors(
    bloodGroup: string,
    city: string
  ): Observable<DonorSearchResult[]> {

    const params = new HttpParams()
      .set('bloodGroup', bloodGroup)
      .set('city', city);

    return this.http.get<DonorSearchResult[]>(
      this.apiUrl,
      { params }
    );
  }

  // Get donor contact number securely
  getDonorContact(
    donorId: number
  ): Observable<DonorContact> {

    const body = new HttpParams()
      .set('donorId', String(donorId));

    return this.http.post<DonorContact>(
      this.contactUrl,
      body,
      {
        withCredentials: true
      }
    );
  }
}
