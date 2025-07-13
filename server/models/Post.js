// server/models/Post.js
import { ObjectId } from "mongodb";
import { getDB } from "../config/database.js";

class Post {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("posts");
    return collection;
  }

  // GET ALL POSTS dengan Cache (ioredis style)
  static async getAllPosts() {
    const cacheKey = "posts:all";

    try {
      // Try to get from cache first
      const cachedPosts = await redis.get(cacheKey);
      if (cachedPosts) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedPosts);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    // If not in cache, fetch from database
    const collection = this.getCollection();

    const posts = await collection
      .aggregate([
        {
          $sort: { createdAt: -1 },
        },
        // Lookup Author
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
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
          $unwind: "$author",
        },
        // Lookup Comment Users
        {
          $lookup: {
            from: "users",
            let: { commentUsernames: "$comments.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$commentUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "commentUsers",
          },
        },
        // Lookup Like Users
        {
          $lookup: {
            from: "users",
            let: { likeUsernames: "$likes.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$likeUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "likeUsers",
          },
        },
        // Add user data to comments and likes
        {
          $addFields: {
            comments: {
              $map: {
                input: "$comments",
                as: "comment",
                in: {
                  $mergeObjects: [
                    "$$comment",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$commentUsers",
                              cond: {
                                $eq: ["$$this.username", "$$comment.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            likes: {
              $map: {
                input: "$likes",
                as: "like",
                in: {
                  $mergeObjects: [
                    "$$like",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$likeUsers",
                              cond: {
                                $eq: ["$$this.username", "$$like.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            commentUsers: 0,
            likeUsers: 0,
          },
        },
      ])
      .toArray();

    // Cache the result for 1 hour (3600 seconds)
    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(posts));
      console.log(`Cache set for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error setting cache:", error);
    }

    return posts;
  }

  // GET POST BY ID dengan Cache (ioredis style)
  static async getPostById(id) {
    const cacheKey = `post:${id}`;

    try {
      // Try to get from cache first
      const cachedPost = await redis.get(cacheKey);
      if (cachedPost) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedPost);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    // If not in cache, fetch from database
    const collection = this.getCollection();

    const posts = await collection
      .aggregate([
        {
          $match: { _id: new ObjectId(id) },
        },
        // Lookup untuk Author
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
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
          $unwind: "$author",
        },
        // Lookup untuk Comments dengan User Data
        {
          $lookup: {
            from: "users",
            let: { commentUsernames: "$comments.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$commentUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "commentUsers",
          },
        },
        // Lookup untuk Likes dengan User Data
        {
          $lookup: {
            from: "users",
            let: { likeUsernames: "$likes.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$likeUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "likeUsers",
          },
        },
        // Add user data to comments and likes
        {
          $addFields: {
            comments: {
              $map: {
                input: "$comments",
                as: "comment",
                in: {
                  $mergeObjects: [
                    "$$comment",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$commentUsers",
                              cond: {
                                $eq: ["$$this.username", "$$comment.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            likes: {
              $map: {
                input: "$likes",
                as: "like",
                in: {
                  $mergeObjects: [
                    "$$like",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$likeUsers",
                              cond: {
                                $eq: ["$$this.username", "$$like.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            commentUsers: 0,
            likeUsers: 0,
          },
        },
      ])
      .toArray();

    if (!posts.length) throw new Error("Post not found");

    const post = posts[0];

    // Cache the result for 1 hour
    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(post));
      console.log(`Cache set for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error setting cache:", error);
    }

    return post;
  }

  // GET POSTS BY USER dengan Cache
  static async getPostsByUser(userId) {
    const cacheKey = `posts:user:${userId}`;

    try {
      // Try to get from cache first
      const cachedPosts = await redis.get(cacheKey);
      if (cachedPosts) {
        console.log(`Cache hit for key: ${cacheKey}`);
        return JSON.parse(cachedPosts);
      }
      console.log(`Cache miss for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error getting cache:", error);
    }

    const collection = this.getCollection();

    const posts = await collection
      .aggregate([
        {
          $match: { authorId: new ObjectId(userId) },
        },
        {
          $sort: { createdAt: -1 },
        },
        // Lookup Author
        {
          $lookup: {
            from: "users",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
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
          $unwind: "$author",
        },
        // Lookup Comment Users
        {
          $lookup: {
            from: "users",
            let: { commentUsernames: "$comments.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$commentUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "commentUsers",
          },
        },
        // Lookup Like Users
        {
          $lookup: {
            from: "users",
            let: { likeUsernames: "$likes.username" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$username", "$$likeUsernames"],
                  },
                },
              },
              {
                $project: {
                  username: 1,
                  name: 1,
                  _id: 1,
                },
              },
            ],
            as: "likeUsers",
          },
        },
        // Add user data to comments and likes
        {
          $addFields: {
            comments: {
              $map: {
                input: "$comments",
                as: "comment",
                in: {
                  $mergeObjects: [
                    "$$comment",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$commentUsers",
                              cond: {
                                $eq: ["$$this.username", "$$comment.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
            likes: {
              $map: {
                input: "$likes",
                as: "like",
                in: {
                  $mergeObjects: [
                    "$$like",
                    {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$likeUsers",
                              cond: {
                                $eq: ["$$this.username", "$$like.username"],
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            commentUsers: 0,
            likeUsers: 0,
          },
        },
      ])
      .toArray();

    // Cache the result for 30 minutes
    try {
      await redis.setex(cacheKey, 1800, JSON.stringify(posts));
      console.log(`Cache set for key: ${cacheKey}`);
    } catch (error) {
      console.error("Error setting cache:", error);
    }

    return posts;
  }

  // CREATE POST dengan Cache Invalidation
  static async createPost(postData, authorId) {
    const collection = this.getCollection();
    const { content, tags, imgUrl } = postData;

    const newPost = {
      content,
      tags: tags || [],
      imgUrl: imgUrl || "",
      authorId: new ObjectId(authorId),
      comments: [],
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(newPost);
    const createdPost = { ...newPost, _id: result.insertedId };

    // Invalidate cache after creating new post
    await this.invalidatePostsCache();

    return createdPost;
  }

  // ADD COMMENT dengan Cache Invalidation
  static async addComment(commentData, username) {
    const collection = this.getCollection();
    const { postId, content } = commentData;

    const comment = {
      content,
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await collection.updateOne(
      { _id: new ObjectId(postId) },
      {
        $push: { comments: comment },
        $set: { updatedAt: new Date() },
      }
    );

    // Invalidate cache after adding comment
    await this.invalidatePostsCache();

    try {
      await redis.del(`post:${postId}`);
      console.log(`Cache invalidated for specific post: ${postId}`);
    } catch (error) {
      console.error("Error invalidating specific post cache:", error);
    }

    // Return updated post with aggregation
    return await this.getPostById(postId);
  }

  // LIKE POST dengan Cache Invalidation
  static async likePost(postId, username) {
    const collection = this.getCollection();

    // Check if already liked
    const existingLike = await collection.findOne({
      _id: new ObjectId(postId),
      "likes.username": username,
    });

    if (existingLike) {
      throw new Error("Already liked this post");
    }

    const like = {
      username,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await collection.updateOne(
      { _id: new ObjectId(postId) },
      {
        $push: { likes: like },
        $set: { updatedAt: new Date() },
      }
    );

    // Invalidate cache after liking
    await this.invalidatePostsCache();

    try {
      await redis.del(`post:${postId}`);
      console.log(`Cache invalidated for specific post: ${postId}`);
    } catch (error) {
      console.error("Error invalidating specific post cache:", error);
    }

    // Return updated post with aggregation
    return await this.getPostById(postId);
  }

  // UNLIKE POST dengan Cache Invalidation
  static async unlikePost(postId, username) {
    const collection = this.getCollection();

    await collection.updateOne(
      { _id: new ObjectId(postId) },
      {
        $pull: { likes: { username } },
        $set: { updatedAt: new Date() },
      }
    );

    // Invalidate cache after unliking
    await this.invalidatePostsCache();

    try {
      await redis.del(`post:${postId}`);
      console.log(`Cache invalidated for specific post: ${postId}`);
    } catch (error) {
      console.error("Error invalidating specific post cache:", error);
    }

    // Return updated post with aggregation
    return await this.getPostById(postId);
  }

  // GET AUTHOR - Helper method (kept for compatibility)
  static async getAuthor(authorId) {
    const db = getDB();
    const author = await db
      .collection("users")
      .findOne({ _id: new ObjectId(authorId) });
    if (author) delete author.password;
    return author;
  }

  // Helper method untuk invalidate semua posts cache
  static async invalidatePostsCache() {
    try {
      // Invalidate all posts cache
      await redis.del("posts:all");
      console.log("Main posts cache invalidated");

      // Invalidate all user-specific posts cache
      const userPostsKeys = await redis.keys("posts:user:*");
      if (userPostsKeys.length > 0) {
        await redis.del(...userPostsKeys);
        console.log(
          `User posts cache invalidated: ${userPostsKeys.join(", ")}`
        );
      }

      console.log("All posts cache invalidated successfully");
    } catch (error) {
      console.error("Error invalidating posts cache:", error);
    }
  }
}

export default Post;
