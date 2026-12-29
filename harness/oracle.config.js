module.exports = { testDir: __dirname, testMatch: 'oracle.spec.js', workers: 2, fullyParallel: true, retries: 0, timeout: 20000, reporter: 'json', use: { baseURL: process.env.BASE } };
