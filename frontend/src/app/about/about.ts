import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class About {

  features = [
    {
      icon: 'bi bi-geo-alt-fill',
      title: 'Location-Based Search',
      description:
        'Find available blood donors based on your required blood group and city.'
    },
    {
      icon: 'bi bi-shield-lock-fill',
      title: 'Privacy First',
      description:
        'Donors have control over their contact information and sharing preferences.'
    },
    {
      icon: 'bi bi-send-fill',
      title: 'Direct Blood Requests',
      description:
        'Send blood requests directly to matching donors and track their responses.'
    },
    {
      icon: 'bi bi-heart-pulse-fill',
      title: 'Emergency Support',
      description:
        'Access contact information for blood donation support organizations.'
    }
  ];

  steps = [
    {
      number: '01',
      icon: 'bi bi-person-plus-fill',
      title: 'Register',
      description:
        'Create your account and provide your donor details.'
    },
    {
      number: '02',
      icon: 'bi bi-search',
      title: 'Find Donors',
      description:
        'Search for available donors by blood group and location.'
    },
    {
      number: '03',
      icon: 'bi bi-send-fill',
      title: 'Send Request',
      description:
        'Send a blood request to a matching donor.'
    },
    {
      number: '04',
      icon: 'bi bi-people-fill',
      title: 'Connect',
      description:
        'Connect with willing donors according to their contact preferences.'
    }
  ];

  coreValues = [
    {
      icon: 'bi bi-heart-fill',
      title: 'Humanity',
      description:
        'Putting people and compassion at the heart of everything we do.'
    },
    {
      icon: 'bi bi-people-fill',
      title: 'Trust',
      description:
        'Encouraging honest information and responsible connections.'
    },
    {
      icon: 'bi bi-lock-fill',
      title: 'Privacy',
      description:
        'Respecting personal information and individual choices.'
    },
    {
      icon: 'bi bi-shield-check',
      title: 'Responsibility',
      description:
        'Promoting safe and responsible use of our platform.'
    }
  ];

}