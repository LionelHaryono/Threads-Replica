// server/models/User.js
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { getDB } from "../config/database.js";
import redis from "../config/redis.js";

class User {
  // GET USER BY ID dengan Cache
  static async getUserById(id) {
    const cacheKey = `user:${id}`;

    try {
      // Try to get from cache first
      const cachedUser = await redis.get(cacheKey);
      if (cachedUser) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedUser);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    const db = getDB();

    const users = await db
      .collection("users")
      .aggregate([
        {
          $match: { _id: new ObjectId(id) },
        },
        // Lookup Followers
        {
          $lookup: {
            from: "follows",
            localField: "_id",
            foreignField: "followingId",
            as: "followersData",
          },
        },
        // Lookup Following
        {
          $lookup: {
            from: "follows",
            localField: "_id",
            foreignField: "followerId",
            as: "followingData",
          },
        },
        // Lookup Follower Users
        {
          $lookup: {
            from: "users",
            let: { followerIds: "$followersData.followerId" },
            pipeline: [
              {
                $match: {
                  $expr: { $in: ["$_id", "$$followerIds"] },
                },
              },
              {
                $project: {
                  password: 0,
                },
              },
            ],
            as: "followers",
          },
        },
        // Lookup Following Users
        {
          $lookup: {
            from: "users",
            let: { followingIds: "$followingData.followingId" },
            pipeline: [
              {
                $match: {
                  $expr: { $in: ["$_id", "$$followingIds"] },
                },
              },
              {
                $project: {
                  password: 0,
                },
              },
            ],
            as: "following",
          },
        },
        {
          $project: {
            password: 0,
            followersData: 0,
            followingData: 0,
          },
        },
      ])
      .toArray();

    if (!users.length) throw new Error("User not found");

    const user = users[0];

    // Cache the result for 30 minutes
    try {
      await redis.setex(cacheKey, 1800, JSON.stringify(user));
      console.log(`Cache set for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error setting cache:", error);
    }

    return user;
  }

  // REGISTER dengan Cache Invalidation
  static async register(userData) {
    const { name, username, email, password } = userData;
    const db = getDB();

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      throw new Error("User already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = {
      name,
      username,
      email,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("users").insertOne(newUser);
    const createdUser = { ...newUser, _id: result.insertedId };

    // Invalidate users cache
    await this.invalidateUsersCache();

    return createdUser;
  }

  // LOGIN (no cache needed - always fresh)
  static async login(email, password) {
    const db = getDB();
    const user = await db.collection("users").findOne({ email });

    if (!user) {
      throw new Error("User not found");
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    return user;
  }

  // SEARCH USERS dengan Cache
  static async searchUsers(keyword) {
    const cacheKey = `search:users:${keyword.toLowerCase()}`;

    try {
      // Try to get from cache first
      const cachedUsers = await redis.get(cacheKey);
      if (cachedUsers) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedUsers);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    const db = getDB();
    const users = await db
      .collection("users")
      .find({
        $or: [
          { name: { $regex: keyword, $options: "i" } },
          { username: { $regex: keyword, $options: "i" } },
        ],
      })
      .toArray();

    users.forEach((user) => delete user.password);

    // Cache search results for 10 minutes
    try {
      await redis.setex(cacheKey, 600, JSON.stringify(users));
      console.log(`Cache set for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error setting cache:", error);
    }

    return users;
  }

  // GET USER BY USERNAME dengan Cache
  static async getUserByUsername(username) {
    const cacheKey = `user:username:${username.toLowerCase()}`;

    try {
      // Try to get from cache first
      const cachedUser = await redis.get(cacheKey);
      if (cachedUser) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedUser);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    const db = getDB();
    const user = await db.collection("users").findOne({
      username: { $regex: username, $options: "i" },
    });

    if (user) {
      delete user.password;
      // Cache the result for 15 minutes
      try {
        await redis.setex(cacheKey, 900, JSON.stringify(user));
        console.log(`Cache set for key: ${cacheKey}`);
      } catch (error) {
        console.error("Error setting cache:", error);
      }
    }

    return user;
  }

  // Helper method untuk invalidate users cache
  static async invalidateUsersCache() {
    try {
      // Invalidate search cache
      const searchKeys = await redis.keys("search:users:*");
      if (searchKeys.length > 0) {
        await redis.del(...searchKeys);
        console.log(`Search cache invalidated: ${searchKeys.join(", ")}`);
      }

      // Invalidate username cache
      const usernameKeys = await redis.keys("user:username:*");
      if (usernameKeys.length > 0) {
        await redis.del(...usernameKeys);
        console.log(`Username cache invalidated: ${usernameKeys.join(", ")}`);
      }

      console.log("Users cache invalidated successfully");
    } catch (error) {
      console.error("Error invalidating users cache:", error);
    }
  }
}

export default User;
