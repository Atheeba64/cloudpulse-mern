const mongoose = require("mongoose");

const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cloudpulse_db";
  try {
    const conn = await mongoose.connect(mongoUri);
    if (process.env.NODE_ENV !== "test") {
      console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    }
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
