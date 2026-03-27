const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

async function login(req, res) {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).populate("membership");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  if (role && user.role !== role) {
    return res.status(403).json({ message: `Please use the ${user.role} login` });
  }

  return res.json({
    token: signToken(user._id),
    user: user.toSafeObject(),
  });
}

async function me(req, res) {
  return res.json({ user: req.user.toSafeObject() });
}

async function logout(req, res) {
  return res.json({ message: "Logged out" });
}

module.exports = { login, me, logout };
