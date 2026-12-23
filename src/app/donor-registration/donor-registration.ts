
import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { DonorRegistrationService } from '../services/donor-registration';

@Component({
  selector: 'app-donor-registration',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './donor-registration.html',
  styleUrl: './donor-registration.css'
})
export class DonorRegistration {

  donorForm: FormGroup;
  isSubmitting = false;

  private route = inject(ActivatedRoute);

  private queryParams = toSignal(
    this.route.queryParamMap,
    {
      initialValue: this.route.snapshot.queryParamMap
    }
  );

  // IDENTIFY REGISTRATION MODE

  get isAccountRegistration(): boolean {
    return this.queryParams().get('mode') === 'account';
  }

  // DYNAMIC PAGE HEADING

  get pageHeading(): string {
    return this.isAccountRegistration
      ? 'Create Your Account'
      : 'Become a Blood Donor';
  }

  // DYNAMIC SUBTITLE

  get pageSubtitle(): string {
    return this.isAccountRegistration
      ? 'Join Blood Donor Connect and make a difference.'
      : 'Your journey to saving lives starts here.';
  }

  // DYNAMIC HEADER ICON

  get pageIcon(): string {
    return this.isAccountRegistration
      ? 'bi bi-person-plus-fill'
      : 'bi bi-heart-pulse-fill';
  }

  constructor(
    private fb: FormBuilder,
    private donorService: DonorRegistrationService
  ) {

    this.donorForm = this.fb.group({

      fullName: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(6)
      ]],

      phone: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],

      bloodGroup: ['', Validators.required],

      city: ['', Validators.required],

      address: ['', Validators.required],

      availability: [true]

    });

  }

  onSubmit() {

    if (this.isSubmitting) {
      return;
    }

    if (this.donorForm.invalid) {
      this.donorForm.markAllAsTouched();
      alert('Please fill all required fields correctly.');
      return;
    }

    this.isSubmitting = true;

    this.donorService.registerDonor(this.donorForm.value).subscribe({

      next: (response: string) => {

        alert(response);

        this.donorForm.reset({
          availability: true
        });

        this.isSubmitting = false;

      },

      error: (error: any) => {

        if (error.status === 409) {

          alert('This email is already registered.');

        } else {

          alert(typeof error.error === 'string'
            ? error.error
            : 'Registration failed. Please try again.');

        }

        this.isSubmitting = false;

      }

    });

  }

}
