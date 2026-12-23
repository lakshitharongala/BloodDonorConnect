import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FaqQuestion {
  question: string;
  answer: string;
}

interface FaqCategory {
  title: string;
  icon: string;
  questions: FaqQuestion[];
}

@Component({
  selector: 'app-faq',
  imports: [RouterLink],
  templateUrl: './faq.html',
  styleUrl: './faq.css'
})
export class Faq {

  openedQuestion: string | null = null;

  faqCategories: FaqCategory[] = [

    // 1. Account and Registration

    {
      title: 'Account & Registration',
      icon: 'bi-person-circle',

      questions: [

        {
          question: 'How do I register as a blood donor?',
          answer: 'Click Become a Donor on the homepage, fill in the required details and submit the registration form.'
        },

        {
          question: 'Is registration free?',
          answer: 'Yes. Registration on Blood Donor Connect is free.'
        },

        {
          question: 'Can I update my profile?',
          answer: 'Yes. Log in to your account and open your donor dashboard to update your profile details.'
        }

      ]
    },

    // 2. Finding Donors

    {
      title: 'Finding Donors',
      icon: 'bi-search',

      questions: [

        {
          question: 'How can I find a blood donor?',
          answer: 'Open Find Donors, select the required blood group, enter your city and search for available donors.'
        },

        {
          question: 'Can I search using my current location?',
          answer: 'Yes. Click Use My Location and allow location access to automatically detect your location for donor searches.'
        },

        {
          question: 'Does the platform guarantee blood availability?',
          answer: 'No. Blood availability depends on individual donors and their willingness and eligibility to donate.'
        }

      ]
    },

    // 3. Blood Requests

    {
      title: 'Blood Requests',
      icon: 'bi-droplet-fill',

      questions: [

        {
          question: 'How do I send a blood request?',
          answer: 'Log in, find a suitable donor and submit a blood request with the required blood and hospital details.'
        },

        {
          question: 'How do I check my blood request status?',
          answer: 'Open the Blood Requests page and select Sent Requests to view the status of your requests.'
        },

        {
          question: 'Can I accept or reject a blood request?',
          answer: 'Yes. Donors can open Received Requests and choose whether to accept or reject a pending request.'
        },

        {
          question: 'How can I contact a donor after my request is accepted?',
          answer: 'Open your accepted request. You can access the donor contact option if the donor has enabled contact sharing.'
        }

      ]
    },

    // 4. Donor Availability

    {
      title: 'Donor Availability',
      icon: 'bi-toggle-on',

      questions: [

        {
          question: 'Can I temporarily stop appearing in donor searches?',
          answer: 'Yes. Turn off your availability from the donor dashboard to hide your profile from new donor searches.'
        },

        {
          question: 'Can I become available again?',
          answer: 'Yes. You can turn on your availability from your donor dashboard whenever you are ready.'
        }

      ]
    }

  ];

  // Expand or collapse a question

  toggleQuestion(
    categoryIndex: number,
    questionIndex: number
  ): void {

    const questionId =
      `${categoryIndex}-${questionIndex}`;

    if (this.openedQuestion === questionId) {

      this.openedQuestion = null;

    } else {

      this.openedQuestion = questionId;

    }

  }

  // Check whether a question is expanded

  isQuestionOpen(
    categoryIndex: number,
    questionIndex: number
  ): boolean {

    return this.openedQuestion ===
      `${categoryIndex}-${questionIndex}`;

  }

}