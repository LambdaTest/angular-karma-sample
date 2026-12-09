// Karma configuration file, see link for more information
// https://karma-runner.github.io/6.4/config/configuration-file.html

const LambdaTunnel = require('@lambdatest/node-tunnel');

module.exports = async function (config) {
  const user = process.env.LT_USERNAME;
  const key = process.env.LT_ACCESS_KEY;
  if (!user || !key) {
    throw new Error('Set LT_USERNAME and LT_ACCESS_KEY before running the tests.');
  }

  // The cloud browser reaches the Karma server on this machine through a TestMu AI (LambdaTest) tunnel.
  const tunnelName = `karma-sample-${Date.now()}`;
  const tunnel = new LambdaTunnel();
  await tunnel.start({ user, key, tunnelName });

  config.set({
    hostname: 'localhost', // hostname, where karma web server will run
    port: 9876,
    frameworks: ['jasmine', 'lt-tunnel'],
    plugins: [
      'karma-jasmine',
      'karma-webdriver-launcher',
      'karma-mocha-reporter',
      // Stops the tunnel when Karma exits.
      { 'framework:lt-tunnel': ['factory', stopTunnelOnExit(tunnel)] }
    ],
    captureTimeout: 600000,
    browserDisconnectTimeout: 90000,
    browserDisconnectTolerance: 1,
    browserNoActivityTimeout: 90000,
    reporters: ['mocha'],
    concurrency: 1,
    browsers: ['chrome'],
    customLaunchers: {
      chrome: {
        base: 'WebDriver',
        config: { hostname: 'hub.lambdatest.com', port: 80 },
        browserName: 'chrome',
        platform: 'Windows 11',
        version: 'latest',
        build: 'Angular Karma Sample',
        name: 'Angular Karma Sample',
        tunnel: true,
        tunnelName,
        video: true, // capture video for your test
        user,
        accessKey: key,
        pseudoActivityInterval: 15000 // heartbeat so the session is not closed as idle
      }
    },
    singleRun: true
  });
};

function stopTunnelOnExit(tunnel) {
  const factory = (emitter) => {
    emitter.on('exit', (done) => tunnel.stop().then(() => done(), () => done()));
  };
  factory.$inject = ['emitter'];
  return factory;
}
