import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/employees/employee.service';
import { Employee } from '../../../core/models/employee.model';

@Component({
  selector: 'app-employee-list',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList {
  private readonly employeeService = inject(EmployeeService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly displayedColumns = [
    'name',
    'email',
    'phone',
    'department',
    'jobTitle',
    'hireDate',
    'salary',
    'actions'
  ];

  readonly employees = signal<Employee[]>([]);
  readonly totalCount = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly isLoading = signal(true);

  constructor() {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading.set(true);

    this.employeeService.getAll(this.pageIndex() + 1, this.pageSize()).subscribe({
      next: (result) => {
        this.employees.set(result.items);
        this.totalCount.set(result.totalCount);
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Could not load employees.', 'Dismiss', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadEmployees();
  }

  deleteEmployee(employee: Employee): void {
    if (!confirm(`Delete ${employee.name}?`)) {
      return;
    }

    this.employeeService.delete(employee.id).subscribe({
      next: () => this.loadEmployees(),
      error: () => this.snackBar.open('Could not delete employee.', 'Dismiss', { duration: 4000 })
    });
  }
}
