import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripInput } from './trip-input';

describe('TripInput', () => {
  let component: TripInput;
  let fixture: ComponentFixture<TripInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripInput]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripInput);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
