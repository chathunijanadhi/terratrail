const { createHash } = require('node:crypto');

function fingerprint(parts) {
  return createHash('sha256').update(JSON.stringify(parts), 'utf8').digest('hex');
}

module.exports = ({ config }) => {
  // Accept the original classroom file during migration. Keep both values from one pair.
  const privatePair = process.env.TERRATRAIL_CLASSROOM_USERNAME || process.env.TERRATRAIL_CLASSROOM_PASSWORD;
  const username = (privatePair ? process.env.TERRATRAIL_CLASSROOM_USERNAME : process.env.EXPO_PUBLIC_DEMO_USERNAME)?.trim().toLowerCase();
  const password = privatePair ? process.env.TERRATRAIL_CLASSROOM_PASSWORD : process.env.EXPO_PUBLIC_DEMO_PASSWORD;
  if (Boolean(username) !== Boolean(password)) {
    throw new Error('Set both classroom account variables in .env, or leave both empty.');
  }
  const extra = { ...config.extra };
  if (username && password) {
    extra.classroomAccount = { account: fingerprint([username]), pair: fingerprint([username, password]) };
  }
  return { ...config, extra };
};
