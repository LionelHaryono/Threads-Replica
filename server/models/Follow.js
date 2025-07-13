// server/models/Follow.js
import { ObjectId } from "mongodb";
import { getDB } from "../config/database.js";
import redis from "../config/redis.js";

class Follow {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("follows");
    return collection;
  }

  // FOLLOW USER dengan Transaction
  static async followUser(followerId, followingId) {
    const db = getDB();
    const session = db.client.startSession();

    try {
      const result = await session.withTransaction(async () => {
        const collection = this.getCollection();

        if (followerId.toString() === followingId.toString()) {
          throw new Error("Cannot follow yourself");
        }

        // Check if already following
        const existingFollow = await collection.findOne(
          {
            followerId: new ObjectId(followerId),
            followingId: new ObjectId(followingId),
          },
          { session }
        );

        if (existingFollow) {
          throw new Error("Already following this user");
        }

        // Check if both users exist
        const usersCollection = db.collection("users");

        const follower = await usersCollection.findOne(
          { _id: new ObjectId(followerId) },
          { session }
        );
        if (!follower) throw new Error("Follower user not found");

        const following = await usersCollection.findOne(
          { _id: new ObjectId(followingId) },
          { session }
        );
        if (!following) throw new Error("Following user not found");

        // Create follow relationship
        const newFollow = {
          followerId: new ObjectId(followerId),
          followingId: new ObjectId(followingId),
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const insertResult = await collection.insertOne(newFollow, { session });

        return { ...newFollow, _id: insertResult.insertedId };
      });

      // Invalidate user cache after follow
      await this.invalidateUserCache(followerId);
      await this.invalidateUserCache(followingId);

      return result;
    } catch (error) {
      console.error("Transaction failed:", error);
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // UNFOLLOW USER dengan Transaction
  static async unfollowUser(followerId, followingId) {
    const db = getDB();
    const session = db.client.startSession();

    try {
      const result = await session.withTransaction(async () => {
        const collection = this.getCollection();

        const deleteResult = await collection.deleteOne(
          {
            followerId: new ObjectId(followerId),
            followingId: new ObjectId(followingId),
          },
          { session }
        );

        if (deleteResult.deletedCount === 0) {
          throw new Error("Follow relationship not found");
        }

        return "Successfully unfollowed user";
      });

      // Invalidate user cache after unfollow
      await this.invalidateUserCache(followerId);
      await this.invalidateUserCache(followingId);

      return result;
    } catch (error) {
      console.error("Transaction failed:", error);
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // GET FOLLOWERS dengan Aggregation
  static async getFollowers(userId) {
    const collection = this.getCollection();

    const followers = await collection
      .aggregate([
        {
          $match: { followingId: new ObjectId(userId) },
        },
        // Lookup follower user data
        {
          $lookup: {
            from: "users",
            localField: "followerId",
            foreignField: "_id",
            as: "follower",
            pipeline: [
              {
                $project: {
                  password: 0,
                },
              },
            ],
          },
        },
        {
          $unwind: "$follower",
        },
      ])
      .toArray();

    return followers;
  }

  // GET FOLLOWING dengan Aggregation
  static async getFollowing(userId) {
    const collection = this.getCollection();

    const following = await collection
      .aggregate([
        {
          $match: { followerId: new ObjectId(userId) },
        },
        // Lookup following user data
        {
          $lookup: {
            from: "users",
            localField: "followingId",
            foreignField: "_id",
            as: "following",
            pipeline: [
              {
                $project: {
                  password: 0,
                },
              },
            ],
          },
        },
        {
          $unwind: "$following",
        },
      ])
      .toArray();

    return following;
  }

  // Helper method untuk invalidate user cache
  static async invalidateUserCache(userId) {
    try {
      await redis.del(`user:${userId}`);
      console.log(`User cache invalidated for user: ${userId}`);
    } catch (error) {
      console.error("Error invalidating user cache:", error);
    }
  }

  // Keep existing methods for backward compatibility
  static async getFollowerUser(followerId) {
    const db = getDB();
    const follower = await db
      .collection("users")
      .findOne({ _id: new ObjectId(followerId) });
    if (follower) delete follower.password;
    return follower;
  }

  static async getFollowingUser(followingId) {
    const db = getDB();
    const following = await db
      .collection("users")
      .findOne({ _id: new ObjectId(followingId) });
    if (following) delete following.password;
    return following;
  }
}

export default Follow;
