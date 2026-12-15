import { fakeAsync, flushMicrotasks } from '@angular/core/testing';

import { Story } from '../models/story';
import { HackerNewsAPIService } from './hackernews-api.service';

class TestRequest {
  method: string;
  url: string;
  status = 200;
  responseText: string;
  onload: () => void;
  onerror: (error: Error) => void;

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  send() {}

  getAllResponseHeaders() {
    return '';
  }

  respond(body: unknown) {
    this.responseText = JSON.stringify(body);
    this.onload();
  }
}

describe('HackerNewsAPIService', () => {
  let service: HackerNewsAPIService;
  let requests: TestRequest[];
  const origin = 'https://node-hnapi.herokuapp.com';

  beforeEach(() => {
    requests = [];
    spyOn(window, 'XMLHttpRequest').and.callFake(() => {
      const request = new TestRequest();
      requests.push(request);
      return request as unknown as XMLHttpRequest;
    });
    service = new HackerNewsAPIService();
  });

  it('lazily fetches the requested feed page and completes with its JSON', fakeAsync(() => {
    const feed = service.fetchFeed('ask', 2);
    const next = jasmine.createSpy('next');
    const complete = jasmine.createSpy('complete');
    const stories = [{ id: 42, title: 'Ask HN: Testing' }];

    expect(requests.length).toBe(0);
    feed.subscribe(next, fail, complete);
    expect(requests[0].method.toUpperCase()).toBe('GET');
    expect(requests[0].url).toBe(origin + '/ask?page=2');
    requests[0].respond(stories);
    flushMicrotasks();

    expect(next).toHaveBeenCalledWith(stories);
    expect(next.calls.count()).toBe(1);
    expect(complete).toHaveBeenCalled();
  }));

  it('fetches an ordinary item without requesting poll options', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const story = { id: 42, type: 'link', title: 'Example story' };

    service.fetchItemContent(42).subscribe(next, fail);
    expect(requests[0].url).toBe(origin + '/item/42');
    requests[0].respond(story);
    flushMicrotasks();

    expect(next).toHaveBeenCalledWith(story);
    expect(requests.length).toBe(1);
  }));

  it('fills each poll option in order and accumulates its votes even when responses arrive out of order', fakeAsync(() => {
    let story: Story;
    service.fetchItemContent(100).subscribe(value => { story = value; }, fail);
    requests[0].respond({ id: 100, type: 'poll', poll: [101, 102] });
    flushMicrotasks();

    expect(requests.map(request => request.url)).toEqual(['/item/100', '/item/101', '/item/102'].map(path => origin + path));
    const first = { id: 101, points: 2, content: 'Morning' };
    const second = { id: 102, points: 5, content: 'Evening' };
    requests[2].respond(second);
    requests[1].respond(first);
    flushMicrotasks();

    expect(story.poll).toEqual([first, second]);
    expect(story.poll_votes_count).toBe(7);
  }));

  it('fetches a user profile by username', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const user = { id: 'alice', karma: 99 };
    service.fetchUser('alice').subscribe(next, fail);
    expect(requests[0].url).toBe(origin + '/user/alice');
    requests[0].respond(user);
    flushMicrotasks();

    expect(next).toHaveBeenCalledWith(user);
  }));

  it('propagates network failures without emitting a value', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const error = jasmine.createSpy('error');
    const failure = new Error('Network unavailable');
    service.fetchUser('alice').subscribe(next, error);
    requests[0].onerror(failure);
    flushMicrotasks();

    expect(next).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(failure);
  }));

  it('reports malformed JSON as an error', fakeAsync(() => {
    const error = jasmine.createSpy('error');
    service.fetchFeed('news', 1).subscribe(fail, error);
    requests[0].responseText = '<html>Not Found</html>';
    requests[0].onload();
    flushMicrotasks();

    expect(error).toHaveBeenCalledWith(jasmine.any(SyntaxError));
  }));

  it('does not emit or complete after the subscription has been cancelled', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const complete = jasmine.createSpy('complete');
    const subscription = service.fetchFeed('news', 1).subscribe(next, fail, complete);
    subscription.unsubscribe();
    requests[0].respond([]);
    flushMicrotasks();

    expect(next).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  }));
});
