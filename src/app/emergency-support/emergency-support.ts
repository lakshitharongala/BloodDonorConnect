import {
  Component,
  OnInit,
  ChangeDetectorRef,
  DestroyRef,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  EmergencySupportService,
  BloodSupportOrganization
} from '../services/emergency-support';

import { finalize, timeout } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-emergency-support',
  imports: [RouterLink],
  templateUrl: './emergency-support.html',
  styleUrl: './emergency-support.css'
})
export class EmergencySupport implements OnInit {

  nationalOrganizations: BloodSupportOrganization[] = [];

  regionalOrganizations: BloodSupportOrganization[] = [];

  isLoading = false;

  errorMessage = '';

  private destroyRef = inject(DestroyRef);

  constructor(
    private emergencySupportService: EmergencySupportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadOrganizations();

  }

  // Load all blood support organizations

  loadOrganizations(): void {

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.nationalOrganizations = [];
    this.regionalOrganizations = [];

    this.emergencySupportService
      .getOrganizations()
      .pipe(
        timeout(10000),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {

          this.isLoading = false;
          this.cdr.markForCheck();

        })
      )
      .subscribe({

        next: (data) => {

          this.nationalOrganizations = data.filter(
            organization =>
              organization.coverageType === 'NATIONAL'
          );

          this.regionalOrganizations = data.filter(
            organization =>
              organization.coverageType === 'REGIONAL'
          );

          this.cdr.markForCheck();

        },

        error: () => {

          this.errorMessage =
            'Unable to load blood support organizations. Please try again.';

          this.cdr.markForCheck();

        }

      });
  }

  // Display organization coverage area

  getCoverageLabel(
    organization: BloodSupportOrganization
  ): string {

    if (organization.coverageType === 'NATIONAL') {

      return 'Nationwide Support';

    }

    if (organization.city && organization.state) {

      return `${organization.city}, ${organization.state}`;

    }

    if (organization.state) {

      return organization.state;

    }

    return 'Andhra Pradesh & Telangana';
  }

  // Display contact button label

  getContactLabel(
    organization: BloodSupportOrganization
  ): string {

    return organization.contactType === 'WHATSAPP'
      ? 'WhatsApp'
      : 'Contact';

  }

  // Generate telephone or WhatsApp link

  getContactLink(
    organization: BloodSupportOrganization
  ): string | null {

    if (!organization.phone) {

      return null;

    }

    const cleanedPhone =
      organization.phone.replace(/[\s()-]/g, '');

    if (!/^\+?\d{7,15}$/.test(cleanedPhone)) {

      return null;

    }

    if (organization.contactType === 'WHATSAPP') {

      if (!/^\+[1-9]\d{7,14}$/.test(cleanedPhone)) {

        return null;

      }

      const whatsappNumber =
        cleanedPhone.replace(/^\+/, '');

      return `https://wa.me/${whatsappNumber}`;

    }

    return `tel:${cleanedPhone}`;

  }

  // Validate organization website

  getWebsiteLink(
    website: string | null
  ): string | null {

    if (!website) {

      return null;

    }

    try {

      const url = new URL(website);

      return url.protocol === 'https:'
        ? url.href
        : null;

    } catch {

      return null;

    }
  }
}