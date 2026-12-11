import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyPlaylists } from './my-playlists';

describe('MyPlaylists', () => {
  let component: MyPlaylists;
  let fixture: ComponentFixture<MyPlaylists>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyPlaylists],
    }).compileComponents();

    fixture = TestBed.createComponent(MyPlaylists);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
