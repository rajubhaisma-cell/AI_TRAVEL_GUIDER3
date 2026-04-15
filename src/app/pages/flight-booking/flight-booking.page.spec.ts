import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlightBookingPage } from './flight-booking.page';

describe('FlightBookingPage', () => {
  let component: FlightBookingPage;
  let fixture: ComponentFixture<FlightBookingPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FlightBookingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
