import { AppPage } from './app.po';
import { browser, logging } from 'protractor';

describe('Hacker News app', () => {
  let page: AppPage;

  beforeEach(() => {
    page = new AppPage();
  });

  it('renders the home link and feed navigation in the header', async () => {
    await page.navigateTo();

    expect(await page.getHomeLink().isDisplayed()).toBe(true);
    expect(await page.getHomeLink().getAttribute('href')).toMatch(/\/news\/1$/);
    expect(await page.getFeedNavLinks().getText()).toEqual(['new', 'show', 'ask', 'jobs']);
  });

  it('loads stories and opens a story discussion from the feed', async () => {
    await browser.manage().window().setSize(1200, 900);
    await page.navigateTo();
    await page.waitForFeedItems();

    expect(await page.getFeedItems().count()).toBeGreaterThan(0);

    const discussion = await page.openFirstDiscussion();
    expect(discussion.url).toMatch(/\/item\/\d+$/);
    expect(await browser.getCurrentUrl()).toBe(discussion.url);
    expect(await page.getItemDetailsTitle()).toBe(discussion.title);
  });

  afterEach(async () => {
    // Assert that there are no errors emitted from the browser
    const logs = await browser.manage().logs().get(logging.Type.BROWSER);
    expect(logs).not.toContain(jasmine.objectContaining({
      level: logging.Level.SEVERE,
    } as logging.Entry));
  });
});
