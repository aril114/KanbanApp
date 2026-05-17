import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CenteredCard } from './centered-card';

describe('CenteredCard', () => {
  let component: CenteredCard;
  let fixture: ComponentFixture<CenteredCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CenteredCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CenteredCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
