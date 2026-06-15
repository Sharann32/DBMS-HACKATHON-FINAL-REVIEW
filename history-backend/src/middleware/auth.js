const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized - No Token Provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized - Invalid Token" });
  }
};

const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "ROLE_ADMIN") {
    return res.status(403).json({ message: "Forbidden - Requires Admin Role" });
  }
  next();
};

module.exports = { verifyToken, verifyAdmin };
