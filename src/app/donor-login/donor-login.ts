
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DonorLoginService } from '../services/donor-login';

@Component({
  selector: 'app-donor-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './donor-login.html',
  styleUrl: './donor-login.css'
})
export class DonorLogin {

  loginForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private donorLoginService: DonorLoginService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {

    if (this.isSubmitting) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const { email, password } = this.loginForm.value;

    this.donorLoginService.loginDonor(email, password).subscribe({

      next: (response: string) => {
        alert(response);
        this.loginForm.reset();
        this.isSubmitting = false;

        this.router.navigate(['/dashboard']);
      },

      error: (error) => {

        if (error.status === 401) {
          alert('Invalid email or password.');
        } else {
          alert('Login failed. Please try again.');
        }

        this.isSubmitting = false;
      }

    });
  }
}
