import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not defined");
  }

  mongoose.connection.on("error", (err) =>
    console.error("MongoDB error:", err),
  );
  mongoose.connection.on("disconnected", () =>
    console.warn("MongoDB disconnected"),
  );
  mongoose.connection.on("reconnected", () =>
    console.log("MongoDB reconnected"),
  );

  const { connection } = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: process.env.NODE_ENV !== "production",
  });

  console.log(`MongoDB connected: ${connection.host}/${connection.name}`);
};

export default connectDB;
