import {
  Component,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

import {
  ContactService,
  ContactMessageData
} from '../services/contact';

import { finalize, timeout } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {

  private contactService = inject(ContactService);

  private cdr = inject(ChangeDetectorRef);

  private destroyRef = inject(DestroyRef);


  // ENQUIRY CATEGORIES

  categories = [

    {
      title: 'General Enquiry',
      icon: 'bi bi-chat-dots-fill',
      description: 'Questions about our platform.'
    },

    {
      title: 'Feedback',
      icon: 'bi bi-chat-square-text-fill',
      description: 'Share your experience with us.'
    },

    {
      title: 'Suggestions',
      icon: 'bi bi-lightbulb-fill',
      description: 'Suggest new improvements.'
    },

    {
      title: 'Other Enquiries',
      icon: 'bi bi-chat-left-dots-fill',
      description: 'Anything else you wish to share.'
    }

  ];


  // CONTACT FORM DATA

  contactForm: ContactMessageData = {

    fullName: '',
    email: '',
    category: 'General Enquiry',
    message: ''

  };


  // FORM STATUS

  isSubmitting = false;

  successMessage = '';

  errorMessage = '';


  // SELECT ENQUIRY CATEGORY

  selectCategory(category: string): void {

    if (this.isSubmitting) {

      return;

    }

    this.contactForm.category = category;

    this.successMessage = '';

    this.errorMessage = '';

  }


  // SUBMIT CONTACT MESSAGE

  submitMessage(form: NgForm): void {

    if (this.isSubmitting) {

      return;

    }

    this.successMessage = '';

    this.errorMessage = '';


    // REMOVE UNNECESSARY SPACES

    const fullName = this.contactForm.fullName.trim();

    const email = this.contactForm.email.trim();

    const category = this.contactForm.category;

    const message = this.contactForm.message.trim();


    // REQUIRED FIELD VALIDATION

    if (
      form.invalid ||
      !fullName ||
      !email ||
      !message
    ) {

      this.errorMessage =
        'Please fill in all required fields.';

      form.control.markAllAsTouched();

      return;

    }


    // EMAIL VALIDATION

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

      this.errorMessage =
        'Please enter a valid email address.';

      return;

    }


    // FULL NAME LENGTH VALIDATION

    if (fullName.length > 100) {

      this.errorMessage =
        'Full name cannot exceed 100 characters.';

      return;

    }


    // EMAIL LENGTH VALIDATION

    if (email.length > 150) {

      this.errorMessage =
        'Email cannot exceed 150 characters.';

      return;

    }


    // MESSAGE LENGTH VALIDATION

    if (message.length > 2000) {

      this.errorMessage =
        'Message cannot exceed 2000 characters.';

      return;

    }


    // CATEGORY VALIDATION

    const validCategory = this.categories.some(

      item => item.title === category

    );

    if (!validCategory) {

      this.errorMessage =
        'Please select a valid enquiry category.';

      return;

    }


    // PREPARE MESSAGE DATA

    const messageData: ContactMessageData = {

      fullName: fullName,

      email: email,

      category: category,

      message: message

    };


    // ENABLE LOADING STATE

    this.isSubmitting = true;


    // SEND MESSAGE TO JAVA BACKEND

    this.contactService.sendMessage(messageData)

      .pipe(

        timeout(15000),

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isSubmitting = false;

          if (!this.destroyRef.destroyed) {

            this.cdr.markForCheck();

          }

        })

      )

      .subscribe({

        // SUCCESS RESPONSE

        next: (response) => {

          this.successMessage =
            response || 'Message sent successfully!';

          this.errorMessage = '';


          // RESET CONTACT FORM

          this.contactForm = {

            fullName: '',

            email: '',

            category: 'General Enquiry',

            message: ''

          };


          form.resetForm({

            fullName: '',

            email: '',

            message: ''

          });

          this.cdr.markForCheck();

        },


        // ERROR RESPONSE

        error: (error) => {

          this.successMessage = '';


          // TIMEOUT OR NETWORK ERROR

          if (
            error.name === 'TimeoutError' ||
            error.status === 0
          ) {

            this.errorMessage =
              'Unable to confirm whether your message was sent. ' +
              'Please check your connection before submitting again.';

          }


          // VALIDATION ERROR

          else if (error.status === 400) {

            this.errorMessage =

              typeof error.error === 'string' &&
              error.error.trim()

                ? error.error

                : 'Please check your entered details.';

          }


          // SERVER OR OTHER ERROR

          else {

            this.errorMessage =
              'Unable to confirm your message submission. ' +
              'Please try again later.';

          }

          this.cdr.markForCheck();

        }

      });

  }

}