import { API_BASE_URL } from '../config/api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';


// CONTACT MESSAGE DATA

export interface ContactMessageData {

  fullName: string;
  email: string;
  category: string;
  message: string;

}


// CONTACT SERVICE

@Injectable({
  providedIn: 'root'
})
export class ContactService {

  private http = inject(HttpClient);

  private apiUrl =
    `${API_BASE_URL}/contact`;


  // SEND CONTACT MESSAGE

  sendMessage(data: ContactMessageData): Observable<string> {

    const body = new HttpParams()

      .set('fullName', data.fullName)
      .set('email', data.email)
      .set('category', data.category)
      .set('message', data.message);


    return this.http.post(

      this.apiUrl,

      body,

      {
        responseType: 'text'
      }

    );

  }

}