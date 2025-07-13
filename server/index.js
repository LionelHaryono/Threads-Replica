// server/index.js
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { userResolvers, userTypeDefs } from "./schemas/userSchema.js";
import { postResolvers, postTypeDefs } from "./schemas/postSchema.js";
import { followResolvers, followTypeDefs } from "./schemas/followSchema.js";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import { connectDB } from "./config/database.js";
// Connect to MongoDB
await connectDB();

console.log("Redis caching is disabled - server running with direct database operations only");

const server = new ApolloServer({
  typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, postResolvers, followResolvers],
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 3000, host: "0.0.0.0" }, // Accept connections from all network interfaces
  context: async function ({ req, res }) {
    const authN = async function () {
      const bearerToken = req.headers.authorization;
      if (!bearerToken) throw new Error("Unauthorized");

      const token = bearerToken.split(" ")[1];
      if (!token) throw new Error("Unauthorized");

      const userToken = jwt.verify(token, process.env.JWT_SECRET || "rahasia");

      const user = await User.getUserById(userToken.userId);

      return user;
    };

    return {
      authN,
    };
  },
});

console.log(`🚀  Server ready at: ${url}`);
