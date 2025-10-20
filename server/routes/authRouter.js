const express = require("express");
const rateLimit = require("express-rate-limit");
const { verifyCredentials, updatePassword } = require("../services/authService");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "登录频繁，请稍后再试。" }
});

router.post("/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: "请提供用户名和密码" });
  }

  try {
    const admin = await verifyCredentials(username, password);
    if (!admin) {
      return res.status(401).json({ error: "用户名或密码错误" });
    }

    req.session.user = admin;

    return res.json({ user: admin });
  } catch (error) {
    return res.status(500).json({ error: "登录失败，请稍后再试" });
  }
});

router.post("/logout", (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

router.get("/me", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ user: null });
  }
  return res.json({ user: req.user });
});

router.post("/change-password", requireAuth, async (req, res) => {
  const { newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: "新密码长度至少 8 位" });
  }

  try {
    await updatePassword(req.user.id, newPassword);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "密码更新失败，请稍后再试" });
  }
});

module.exports = router;
