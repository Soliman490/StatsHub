const crypto = require('crypto');

const INTERNAL_SECRET = process.env.INTERNAL_API_SECRET;

function signRequest(path) {
  const timestamp = Date.now().toString();
  const signature = crypto
    .createHmac('sha256', INTERNAL_SECRET)
    .update(`${path}:${timestamp}`)
    .digest('hex');
  return { timestamp, signature };
}

module.exports = { signRequest };