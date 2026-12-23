import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BloodSupportOrganization {

  organizationId: number;
  organizationName: string;
  state: string | null;
  city: string | null;
  phone: string | null;
  website: string | null;
  description: string | null;

  coverageType: 'NATIONAL' | 'REGIONAL';

  contactType: 'PHONE' | 'WHATSAPP';

}

@Injectable({
  providedIn: 'root'
})
export class EmergencySupportService {

  private apiUrl =
    'http://localhost:8081/BloodDonorConnect/emergency-support';

  constructor(private http: HttpClient) {}

  // Retrieve all blood support organizations

  getOrganizations(): Observable<BloodSupportOrganization[]> {

    return this.http.get<BloodSupportOrganization[]>(
      this.apiUrl
    );

  }
}