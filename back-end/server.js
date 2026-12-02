const server = require("./app");
require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const port = process.env.PORT || 3000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to Mongodb");

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

startServer();

const close = () => {
  listener.close();
};

module.exports = {
  close: close,
};
