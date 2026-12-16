import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';

import { SharedComponentsModule } from '../shared/components/shared-components.module';
import { User } from '../shared/models/user';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { UserComponent } from './user.component';

describe('UserComponent', () => {
  let fixture: ComponentFixture<UserComponent>;
  let profile: HTMLElement;
  let api: jasmine.SpyObj<HackerNewsAPIService>;
  let user: User;

  beforeEach(async () => {
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchUser']);
    await TestBed.configureTestingModule({
      declarations: [UserComponent],
      imports: [RouterTestingModule, SharedComponentsModule],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: ActivatedRoute, useValue: { params: of({ id: 'reader' }) } }
      ]
    }).compileComponents();

    user = Object.assign(new User(), {
      id: 'reader',
      karma: 42,
      created: '3 years ago',
      about: '<strong>About the reader</strong>'
    });
    fixture = TestBed.createComponent(UserComponent);
    profile = fixture.nativeElement;
  });

  it('loads the user from the route and renders the name, karma, age and about text', () => {
    const response = new Subject<User>();
    api.fetchUser.and.returnValue(response);
    fixture.detectChanges();

    expect(api.fetchUser).toHaveBeenCalledWith('reader');
    expect(profile.querySelector('app-loader')).not.toBeNull();

    response.next(user);
    response.complete();
    fixture.detectChanges();

    expect(profile.querySelector('app-loader')).toBeNull();
    expect(profile.querySelector('.name').textContent).toBe('reader');
    expect(profile.querySelector('.right').textContent).toBe('42 ★');
    expect(profile.querySelector('.age').textContent).toBe('Created 3 years ago');
    expect(profile.querySelector('.other-details strong').textContent).toBe('About the reader');
  });

  it('omits the about section when the bio is empty', () => {
    user.about = '';
    api.fetchUser.and.returnValue(of(user));
    fixture.detectChanges();

    expect(profile.querySelector('.profile')).not.toBeNull();
    expect(profile.querySelector('.other-details')).toBeNull();
  });

  it('renders an error for a failed user request', () => {
    api.fetchUser.and.returnValue(throwError(new Error('Offline')));
    fixture.detectChanges();

    expect(profile.querySelector('app-error-message .strong').textContent).toBe('Could not load user reader.');
    expect(profile.querySelector('.profile')).toBeNull();
    expect(profile.querySelector('app-loader')).toBeNull();
  });
});
