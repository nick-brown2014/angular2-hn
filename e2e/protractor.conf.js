// @ts-check
// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');

/**
 * @type { import("protractor").Config }
 */
exports.config = {
  allScriptsTimeout: 11000,
  specs: [
    './src/**/*.e2e-spec.ts'
  ],
  capabilities: {
    browserName: 'chrome',
    chromeOptions: {
      binary: process.env.CHROME_BIN,
      args: ['--headless', '--no-sandbox', '--window-size=1280,900']
    }
  },
  chromeDriver: process.env.CHROMEDRIVER_BIN,
  SELENIUM_PROMISE_MANAGER: false,
  directConnect: true,
  baseUrl: 'http://localhost:4200/',
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 30000,
    print: function() {}
  },
  async onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.json')
    });
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    const { browser } = require('protractor');
    const { Command } = require('selenium-webdriver/lib/command');
    const { installApiFixture } = require('./src/api-fixture');
    const driver = browser.driver;
    driver.getExecutor().defineCommand('executeCdp', 'POST', '/session/:sessionId/goog/cdp/execute');
    await driver.schedule(new Command('executeCdp')
      .setParameter('cmd', 'Page.addScriptToEvaluateOnNewDocument')
      .setParameter('params', { source: '(' + installApiFixture.toString() + ')();' }), 'Install HN API fixture');
  }
};