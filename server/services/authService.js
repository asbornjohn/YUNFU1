const bcrypt = require("bcryptjs");
const adminRepository = require("../repositories/adminRepository");

async function verifyCredentials(username, password) {
  const admin = adminRepository.findByUsername(username);
  if (!admin) {
    return null;
  }

  const match = await bcrypt.compare(password, admin.password_hash);
  if (!match) {
    return null;
  }

  return {
    id: admin.id,
    username: admin.username,
    role: admin.role
  };
}

async function updatePassword(adminId, newPassword) {
  const hash = await bcrypt.hash(newPassword, 10);
  adminRepository.updatePassword(adminId, hash);
}

module.exports = {
  verifyCredentials,
  updatePassword
};
