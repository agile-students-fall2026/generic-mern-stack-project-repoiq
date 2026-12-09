require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const port = process.env.PORT || 3000;

async function startServer() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.error("Missing MONGODB_URI or JWT_SECRET in back-end/.env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  return app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
if (require.main === module) {
  startServer().catch((error) => {
    console.error("Error:", error.message);
    process.exit(1);
  });
}

module.exports = { startServer };
