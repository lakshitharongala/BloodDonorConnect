import {
  Component,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

import {
  ReportIssueService,
  IssueReportData
} from '../services/report-issue';

import { finalize, timeout } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './report-issue.html',
  styleUrl: './report-issue.css'
})
export class ReportIssue {

  private reportIssueService = inject(ReportIssueService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  categories: string[] = [
    'Fake Donor Profile',
    'Incorrect Donor Information',
    'Suspicious Activity',
    'Blood Request Misuse',
    'Technical Issue',
    'Other'
  ];

  reportForm: IssueReportData = {
    fullName: '',
    email: '',
    category: '',
    subject: '',
    description: ''
  };

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  submitReport(form: NgForm): void {

    if (this.isSubmitting) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    const data: IssueReportData = {
      fullName: this.reportForm.fullName.trim(),
      email: this.reportForm.email.trim(),
      category: this.reportForm.category.trim(),
      subject: this.reportForm.subject.trim(),
      description: this.reportForm.description.trim()
    };

    if (form.invalid ||
        !data.fullName ||
        !data.email ||
        !data.category ||
        !data.subject ||
        !data.description) {

      form.control.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (!this.categories.includes(data.category)) {
      this.errorMessage = 'Please select a valid issue category.';
      return;
    }

    if (
      data.fullName.length > 100 ||
      data.email.length > 150 ||
      data.subject.length > 200 ||
      data.description.length > 2000
    ) {
      this.errorMessage = 'Field length limit exceeded.';
      return;
    }

    this.isSubmitting = true;

    this.reportIssueService.submitReport(data)
      .pipe(
        timeout(15000),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isSubmitting = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: () => {

          this.successMessage =
            'Your issue has been reported successfully!';

          this.reportForm = {
            fullName: '',
            email: '',
            category: '',
            subject: '',
            description: ''
          };

          form.resetForm(this.reportForm);
          this.cdr.markForCheck();
        },

        error: (error) => {

          if (error.name === 'TimeoutError' || error.status === 0) {

            this.errorMessage =
              'Submission could not be confirmed. Please avoid submitting duplicate reports.';

          } else if (
            error.status === 400 &&
            typeof error.error === 'string'
          ) {

            this.errorMessage = error.error;

          } else {

            this.errorMessage =
              'Unable to submit your report. Please try again later.';
          }

          this.cdr.markForCheck();
        }
      });
  }
}