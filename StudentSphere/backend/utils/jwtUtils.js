import jwt from "jsonwebtoken";

const generateToken = (id, userType) => {
  return jwt.sign({ id, userType }, process.env.JWT_SECRET || "your-secret-key", {
    expiresIn: "30d",
  });
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
  } catch (error) {
    throw new Error("Invalid token");
  }
};

export { generateToken, verifyToken };
