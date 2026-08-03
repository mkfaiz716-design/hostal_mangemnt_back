const { Notification, User } = require('../models');

/**
 * Create a notification for a specific user.
 */
async function notify(userId, { type = 'info', title, message, link }) {
  if (!userId) return null;
  return Notification.create({ userId, type, title, message, link });
}

/**
 * Broadcast a notification to every user of the given roles.
 * @param {string[]} roles - user roles to notify (e.g. ['admin', 'staff'])
 */
async function notifyRoles(roles, payload) {
  const users = await User.findAll({ where: { role: roles } });
  return Promise.all(users.map((u) => notify(u.id, payload)));
}

module.exports = { notify, notifyRoles };