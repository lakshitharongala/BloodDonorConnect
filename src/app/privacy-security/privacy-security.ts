
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PrivacySection {
  id: string;
  title: string;
  icon: string;
  description: string;
  details: string[];
  buttonText?: string;
  route?: string;
}

@Component({
  selector: 'app-privacy-security',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './privacy-security.html',
  styleUrl: './privacy-security.css'
})
export class PrivacySecurity {

  selectedSection: PrivacySection | null = null;

  privacySections: PrivacySection[] = [

    {
      id: 'account-security',
      title: 'Account Security',
      icon: 'bi bi-lock-fill',
      description: 'Password protection and secure account access.',
      details: [
        'Your password is stored in hashed form.',
        'Account access requires registered login credentials.',
        'Never share your password with other users.',
        'Always log out when using a shared device.'
      ]
    },

    {
      id: 'personal-data',
      title: 'Personal Data',
      icon: 'bi bi-person-fill',
      description: 'Understand how your personal information is used.',
      details: [
        'Registration collects your name, email, phone number, blood group and address.',
        'Your information supports account management and donor matching.',
        'Your email and complete address are not displayed in public donor search results.',
        'You can update your personal information from your dashboard.'
      ]
    },

    {
      id: 'contact-privacy',
      title: 'Contact Privacy',
      icon: 'bi bi-telephone-fill',
      description: 'Control who can access your phone number.',
      details: [
        'Your phone number is not displayed directly in public donor search results.',
        'You can manage your contact-sharing preference from your dashboard.',
        'Contact sharing for accepted blood requests can be managed separately.',
        'Avoid sharing unnecessary personal information with unknown users.'
      ],
      buttonText: 'Manage Contact Settings',
      route: '/dashboard'
    },

    {
      id: 'location-privacy',
      title: 'Location Privacy',
      icon: 'bi bi-geo-alt-fill',
      description: 'Location access only with your permission.',
      details: [
        'Location access requires your browser permission.',
        'Your detected city helps you search for nearby blood donors.',
        'Continuous live location tracking is not required for donor searches.',
        'You can deny location access and enter your city manually.'
      ],
      buttonText: 'Find Donors',
      route: '/find-donors'
    },

    {
      id: 'safe-blood-requests',
      title: 'Safe Blood Requests',
      icon: 'bi bi-shield-fill-check',
      description: 'Manage requests and contact-sharing permissions.',
      details: [
        'Donors can accept or reject received blood requests.',
        'Contact sharing for accepted requests depends on the applicable permission.',
        'Review request information carefully before accepting.',
        'Never send money or sensitive information to unknown users.'
      ],
      buttonText: 'View Blood Requests',
      route: '/blood-requests'
    },

    {
      id: 'privacy-controls',
      title: 'Your Privacy Controls',
      icon: 'bi bi-gear-fill',
      description: 'Manage your profile and donation availability.',
      details: [
        'Update your personal profile information.',
        'Turn your donation availability on or off.',
        'Manage your contact-sharing preferences.',
        'Review your received and sent blood requests from the Blood Requests page.'
      ],
      buttonText: 'Go to Dashboard',
      route: '/dashboard'
    }

  ];

  openSection(section: PrivacySection): void {

    this.selectedSection = section;

  }

  closeSection(): void {

    this.selectedSection = null;

  }

}
