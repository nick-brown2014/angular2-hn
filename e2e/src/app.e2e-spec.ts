import { browser } from 'protractor';
import { AppPage } from './app.po';

describe('Hacker News browsing', () => {
  const page = new AppPage();

  beforeEach(async () => {
    await page.navigateToFeed();
  });

  it('redirects the homepage to the first news feed and displays its stories', async () => {
    expect(await browser.getCurrentUrl()).toMatch(/\/news\/1$/);
    expect(await page.getFeedTitle()).toBe('A dependable Hacker News test story');
  });

  it('opens an item from the feed and displays its discussion', async () => {
    await page.openFirstItem();

    expect(await browser.getCurrentUrl()).toMatch(/\/item\/42$/);
    expect(await page.getItemTitle()).toBe('A dependable Hacker News test story');
    expect(await page.getFirstComment()).toBe('A fixture comment');
  });

  it('shows a useful error when the selected author profile is unavailable', async () => {
    await page.openFirstAuthor();

    expect(await browser.getCurrentUrl()).toMatch(/\/user\/alice$/);
    expect(await page.getProfileError()).toBe('Could not load user alice.');
  });
});
