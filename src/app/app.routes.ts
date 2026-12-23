import { Routes } from '@angular/router';
import { Home } from './home/home';
import { DonorRegistration } from './donor-registration/donor-registration';
import { DonorLogin } from './donor-login/donor-login';
import { DonorDashboard } from './donor-dashboard/donor-dashboard';
import { FindDonors } from './find-donors/find-donors';
import { BloodRequests } from './blood-requests/blood-requests';
import { EmergencySupport } from './emergency-support/emergency-support';
import { Faq } from './faq/faq';
import { PrivacySecurity } from './privacy-security/privacy-security';
import { ReportIssue } from './report-issue/report-issue';
import { About } from './about/about';
import { Contact } from './contact/contact';

export const routes: Routes = [

  {
    path: '',
    component: Home
  },

  {
    path: 'register',
    component: DonorRegistration
  },

  {
    path: 'login',
    component: DonorLogin
  },

  {
    path: 'dashboard',
    component: DonorDashboard
  },

  {
    path: 'find-donors',
    component: FindDonors
  },

  {
    path: 'blood-requests',
    component: BloodRequests
  },

  {
    path: 'emergency-support',
    component: EmergencySupport
  },

  {
    path: 'faq',
    component: Faq
  },

  {
    path: 'privacy-security',
    component: PrivacySecurity
  },

  {
    path: 'report-issue',
    component: ReportIssue
  },

  {
    path: 'about',
    component: About
  },

  {
    path: 'contact',
    component: Contact
  }

];