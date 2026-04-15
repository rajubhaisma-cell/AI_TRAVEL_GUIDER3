import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubTabPage } from './sub-tab.page';

describe('SubTabPage', () => {
  let component: SubTabPage;
  let fixture: ComponentFixture<SubTabPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SubTabPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
