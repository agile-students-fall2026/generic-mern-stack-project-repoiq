const jwt = require("jsonwebtoken");
const User = require("./models/User");

module.exports = async function requireAuth(req, res, next) {
  const deny = () =>
    res.status(401).json({
      message: "Please log in again.",
      error: "Please log in again.",
    });

  const token = /^Bearer\s+(\S+)$/i.exec(req.get("Authorization") || "")?.[1];

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload?.userId !== "string" ||
      !/^[a-f0-9]{24}$/i.test(payload.userId)
    )
      return deny();
  } catch {
    return deny();
  }

  req.user = await User.findById(payload.userId)
    .select("name username email bio")
    .lean();

  if (!req.user) return deny();

  req.owner = { userId: req.user._id };
  next();
};
