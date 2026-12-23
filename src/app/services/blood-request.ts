
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BloodRequestData {
  donorId: number;
  bloodGroup: string;
  hospitalName: string;
  city: string;
  unitsRequired: number;
  requiredDate: string;
  message: string;
}

export interface ReceivedBloodRequest {
  requestId: number;
  bloodGroup: string;
  hospitalName: string;
  city: string;
  unitsRequired: number;
  requiredDate: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  shareContact: boolean;
  createdAt: string;
}

export interface SentBloodRequest {
  requestId: number;
  bloodGroup: string;
  hospitalName: string;
  city: string;
  unitsRequired: number;
  requiredDate: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  shareContact: boolean;
  createdAt: string;
}

// Accepted request donor contact
export interface AcceptedRequestContact {
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class BloodRequestService {

  private apiUrl =
    'http://localhost:8081/BloodDonorConnect/blood-request';

  private receivedRequestsUrl =
    'http://localhost:8081/BloodDonorConnect/received-blood-requests';

  private updateStatusUrl =
    'http://localhost:8081/BloodDonorConnect/update-blood-request-status';

  private sentRequestsUrl =
    'http://localhost:8081/BloodDonorConnect/sent-blood-requests';

  private acceptedRequestContactUrl =
    'http://localhost:8081/BloodDonorConnect/accepted-request-contact';

  private updateContactPermissionUrl =
    'http://localhost:8081/BloodDonorConnect/update-request-contact-permission';

  constructor(private http: HttpClient) {}

  // Send blood request
  sendBloodRequest(request: BloodRequestData): Observable<string> {

    const body = new HttpParams()
      .set('donorId', String(request.donorId))
      .set('bloodGroup', request.bloodGroup)
      .set('hospitalName', request.hospitalName)
      .set('city', request.city)
      .set('unitsRequired', String(request.unitsRequired))
      .set('requiredDate', request.requiredDate)
      .set('message', request.message);

    return this.http.post(this.apiUrl, body, {
      responseType: 'text',
      withCredentials: true
    });
  }

  // Get received blood requests
  getReceivedRequests(): Observable<ReceivedBloodRequest[]> {

    return this.http.get<ReceivedBloodRequest[]>(
      this.receivedRequestsUrl,
      {
        withCredentials: true
      }
    );
  }

  // Accept or reject blood request
  // Include explicit contact sharing permission
  updateRequestStatus(
    requestId: number,
    status: 'Accepted' | 'Rejected',
    shareContact: boolean
  ): Observable<string> {

    const body = new HttpParams()
      .set('requestId', String(requestId))
      .set('status', status)
      .set(
        'shareContact',
        String(status === 'Accepted' && shareContact)
      );

    return this.http.post(this.updateStatusUrl, body, {
      responseType: 'text',
      withCredentials: true
    });
  }

  // Get sent blood requests
  getSentRequests(): Observable<SentBloodRequest[]> {

    return this.http.get<SentBloodRequest[]>(
      this.sentRequestsUrl,
      {
        withCredentials: true
      }
    );
  }

  // Get donor contact for an accepted blood request
  getAcceptedRequestContact(
    requestId: number
  ): Observable<AcceptedRequestContact> {

    const body = new HttpParams()
      .set('requestId', String(requestId));

    return this.http.post<AcceptedRequestContact>(
      this.acceptedRequestContactUrl,
      body,
      {
        withCredentials: true
      }
    );
  }

  // Enable or disable contact sharing
  // for a specific accepted blood request
  updateRequestContactPermission(
    requestId: number,
    shareContact: boolean
  ): Observable<string> {

    const body = new HttpParams()
      .set('requestId', String(requestId))
      .set('shareContact', String(shareContact));

    return this.http.post(
      this.updateContactPermissionUrl,
      body,
      {
        responseType: 'text',
        withCredentials: true
      }
    );
  }
}
