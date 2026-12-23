
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DonorLoginService {

  private apiUrl = 'http://localhost:8081/BloodDonorConnect/login';

  constructor(private http: HttpClient) {}

  loginDonor(email: string, password: string): Observable<string> {

    const body = new HttpParams()
      .set('email', email)
      .set('password', password);

    return this.http.post(this.apiUrl, body, {
      responseType: 'text',
      withCredentials: true
    });
  }
}
