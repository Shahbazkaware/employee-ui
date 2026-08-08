import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/employees/employee.service';

@Component({
  selector: 'app-employee-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css'
})
export class EmployeeForm {
  private readonly formBuilder = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  private readonly employeeId = this.route.snapshot.paramMap.get('id');
  readonly isEditMode = this.employeeId !== null;

  readonly form = this.formBuilder.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    department: [''],
    jobTitle: [''],
    hireDate: [null as Date | null],
    addressStreet: [''],
    addressCity: [''],
    addressPostalCode: [''],
    salary: [null as number | null]
  });

  readonly isLoading = signal(this.isEditMode);
  readonly isSubmitting = signal(false);

  constructor() {
    if (this.employeeId) {
      this.employeeService.getById(this.employeeId).subscribe({
        next: (employee) => {
          this.form.patchValue({
            ...employee,
            hireDate: employee.hireDate ? new Date(employee.hireDate) : null
          });
          this.isLoading.set(false);
        },
        error: () => {
          this.snackBar.open('Could not load employee.', 'Dismiss', { duration: 4000 });
          this.isLoading.set(false);
        }
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const raw = this.form.getRawValue();
    const request = {
      name: raw.name!,
      email: raw.email!,
      phone: raw.phone!,
      department: raw.department || null,
      jobTitle: raw.jobTitle || null,
      hireDate: raw.hireDate ? this.toIsoDate(raw.hireDate) : null,
      addressStreet: raw.addressStreet || null,
      addressCity: raw.addressCity || null,
      addressPostalCode: raw.addressPostalCode || null,
      salary: raw.salary
    };

    const save$ = this.employeeId
      ? this.employeeService.update(this.employeeId, request)
      : this.employeeService.create(request);

    save$.subscribe({
      next: () => this.router.navigate(['/employees']),
      error: (error: HttpErrorResponse) => {
        this.snackBar.open(
          error.status === 409 ? 'An employee with that email already exists.' : 'Could not save employee.',
          'Dismiss',
          { duration: 4000 }
        );
        this.isSubmitting.set(false);
      }
    });
  }

  private toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
