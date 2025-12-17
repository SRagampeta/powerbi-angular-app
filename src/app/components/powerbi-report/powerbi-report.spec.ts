import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PowerbiReport } from './powerbi-report';

describe('PowerbiReport', () => {
  let component: PowerbiReport;
  let fixture: ComponentFixture<PowerbiReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PowerbiReport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PowerbiReport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
