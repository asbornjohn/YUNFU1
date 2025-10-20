function attachUser(req, res, next) {
  const sessionUser = req.session?.user;
  if (sessionUser) {
    req.user = {
      id: sessionUser.id,
      username: sessionUser.username,
      role: sessionUser.role || "admin"
    };
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "未登录或会话已失效" });
  }
  return next();
}

module.exports = {
  attachUser,
  requireAuth
};
