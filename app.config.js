const { createHash } = require('node:crypto');

function fingerprint(parts) {
  return createHash('sha256').update(JSON.stringify(parts), 'utf8').digest('hex');
}

module.exports = ({ config }) => {
  const username = process.env.TERRATRAIL_CLASSROOM_USERNAME?.trim().toLowerCase();
  const password = process.env.TERRATRAIL_CLASSROOM_PASSWORD;
  if (Boolean(username) !== Boolean(password)) {
    throw new Error('Set both classroom account variables in .env, or leave both empty.');
  }
  const extra = { ...config.extra };
  if (username && password) {
    extra.classroomAccount = { account: fingerprint([username]), pair: fingerprint([username, password]) };
  }
  return { ...config, extra };
};
