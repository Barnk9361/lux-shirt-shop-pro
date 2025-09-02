
const { json, getCookie, verifyJWT } = require("./_common.js");

exports.handler = async (event) => {
  const token = getCookie(event, "lxtk");
  const payload = token ? verifyJWT(token) : null;
  return json(200, { authenticated: !!(payload && payload.role === "admin") });
};
