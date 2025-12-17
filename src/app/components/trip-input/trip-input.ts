import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-trip-input',
  imports: [CommonModule, FormsModule],
  templateUrl: './trip-input.html',
  styleUrl: './trip-input.css'
})
export class TripInput {
  tripId: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private router: Router) {}

  onSubmit(): void {
    if (this.validateTripId()) {
      this.navigateToReport();
    }
  }

  validateTripId(): boolean {
    this.errorMessage = '';
    
    if (!this.tripId || this.tripId.trim() === '') {
      this.errorMessage = 'Please enter a Trip ID';
      return false;
    }

    // Basic validation - adjust according to your trip ID format
    if (this.tripId.length < 3) {
      this.errorMessage = 'Trip ID must be at least 3 characters long';
      return false;
    }

    return true;
  }

  navigateToReport(): void {
    this.isLoading = true;
    
    // Navigate to report component with trip ID as parameter
    this.router.navigate(['/report', 'aub-loaded-tally'], { 
      queryParams: { tripId: this.tripId.trim() } 
    }).then(() => {
      this.isLoading = false;
    }).catch(error => {
      this.errorMessage = 'Failed to navigate to report';
      this.isLoading = false;
      console.error('Navigation error:', error);
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  clearInput(): void {
    this.tripId = '';
    this.errorMessage = '';
  }
}
