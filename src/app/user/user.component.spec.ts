import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Subject, of } from 'rxjs';

import { SharedComponentsModule } from '../shared/components/shared-components.module';
import { User } from '../shared/models/user';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { UserComponent } from './user.component';

describe('UserComponent', () => {
  let fixture: ComponentFixture<UserComponent>;
  let response: Subject<User>;
  let api: jasmine.SpyObj<HackerNewsAPIService>;
  let back: jasmine.Spy;

  beforeEach(() => {
    response = new Subject();
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchUser']);
    api.fetchUser.and.returnValue(response);
    back = jasmine.createSpy('back');
    TestBed.configureTestingModule({
      declarations: [UserComponent],
      imports: [SharedComponentsModule],
      providers: [
        { provide: ActivatedRoute, useValue: { params: of({ id: 'alice' }) } },
        { provide: HackerNewsAPIService, useValue: api },
        { provide: Location, useValue: { back } }
      ]
    });
    fixture = TestBed.createComponent(UserComponent);
    fixture.detectChanges();
  });

  afterEach(() => { response.complete(); });

  it('loads the route user, displays profile details and supports back navigation', () => {
    expect(api.fetchUser).toHaveBeenCalledWith('alice');
    expect(fixture.nativeElement.querySelector('app-loader')).not.toBeNull();

    response.next(Object.assign(new User(), { id: 'alice', karma: 21, created: '2020-01-02', about: '<b>About Alice</b>' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.profile .name').textContent).toBe('alice');
    expect(fixture.nativeElement.querySelector('.profile .right').textContent).toContain('21');
    expect(fixture.nativeElement.querySelector('.age').textContent).toContain('2020-01-02');
    expect(fixture.nativeElement.querySelector('.other-details b').textContent).toBe('About Alice');
    expect(fixture.nativeElement.querySelector('app-loader')).toBeNull();
    fixture.nativeElement.querySelector('.back-button').click();
    expect(back).toHaveBeenCalled();
  });

  it('replaces the loader with an error that names the missing user', () => {
    response.error(new Error('Not found'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-error-message .strong').textContent).toBe('Could not load user alice.');
    expect(fixture.nativeElement.querySelector('app-loader, .profile')).toBeNull();
  });
});
