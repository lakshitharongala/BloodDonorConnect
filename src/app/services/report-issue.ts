import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface IssueReportData {
  fullName: string;
  email: string;
  category: string;
  subject: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportIssueService {

  private http = inject(HttpClient);

  private apiUrl =
    'http://localhost:8081/BloodDonorConnect/report-issue';

  submitReport(data: IssueReportData): Observable<string> {

    const body = new HttpParams()
      .set('fullName', data.fullName)
      .set('email', data.email)
      .set('category', data.category)
      .set('subject', data.subject)
      .set('description', data.description);

    return this.http.post(this.apiUrl, body, {
      responseType: 'text'
    });
  }
}