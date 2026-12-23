import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  DonorProfileService
} from '../services/donor-profile';

import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  isLoggedIn = false;
  isCheckingSession = true;
  isLoggingOut = false;
  sessionError = '';

  isMobileMenuOpen = false;

  constructor(
    private donorProfileService: DonorProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.checkLoginStatus();
  }

  // Toggle mobile navigation
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  // Close mobile navigation
  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  // Check existing login session
  checkLoginStatus(): void {

    this.isCheckingSession = true;
    this.sessionError = '';

    this.donorProfileService
      .getProfile()
      .pipe(
        timeout(10000),
        finalize(() => {
          this.isCheckingSession = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: () => {
          this.isLoggedIn = true;
        },

        error: (error) => {
          this.isLoggedIn = false;

          if (error.status !== 401) {
            this.sessionError =
              'Unable to check login status. Please refresh.';
          }
        }

      });
  }

  // Logout from homepage
  logout(): void {

    if (
      this.isLoggingOut ||
      this.isCheckingSession
    ) return;

    this.isLoggingOut = true;

    this.donorProfileService
      .logout()
      .pipe(
        timeout(10000),
        finalize(() => {
          this.isLoggingOut = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: () => {
          this.isLoggedIn = false;
          this.sessionError = '';
          this.closeMobileMenu();
        },

        error: (error) => {
          console.error('Logout failed:', error);
          alert('Unable to confirm logout. Please try again.');
        }

      });
  }
}