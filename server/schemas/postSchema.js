// server/schemas/postSchema.js
import Post from "../models/Post.js";

export const postTypeDefs = `#graphql
  type Post {
    _id: ID!
    content: String!
    tags: [String]
    imgUrl: String
    authorId: ID!
    author: User
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
  }

  type Comment {
    content: String!
    username: String!
    user: User
    createdAt: String
    updatedAt: String
  }

  type Like {
    username: String!
    user: User
    createdAt: String
    updatedAt: String
  }

  input CreatePostInput {
    content: String!
    tags: [String]
    imgUrl: String
  }

  input CommentInput {
    postId: ID!
    content: String!
  }

  input LikeInput {
    postId: ID!
  }

  type Query {
    getPosts: [Post]
    getPostById(id: ID!): Post
    getPostsByUser(userId: ID!): [Post]
  }

  type Mutation {
    createPost(input: CreatePostInput!): Post
    addComment(input: CommentInput!): Post
    likePost(input: LikeInput!): Post
    unlikePost(input: LikeInput!): Post
  }
`;

export const postResolvers = {
  Query: {
    getPosts: async function () {
      console.log("🔍 Fetching posts (with cache)...");
      return await Post.getAllPosts();
    },
    getPostById: async function (_, args) {
      const { id } = args;
      console.log(`🔍 Fetching post ${id} (with cache)...`);
      return await Post.getPostById(id);
    },
    getPostsByUser: async function (_, args) {
      const { userId } = args;
      console.log(`🔍 Fetching posts for user ${userId} (with cache)...`);
      return await Post.getPostsByUser(userId);
    },
  },
  Mutation: {
    createPost: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      console.log(`✍️ Creating new post (cache will be invalidated)...`);
      return await Post.createPost(args.input, user._id);
    },
    addComment: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      console.log(`💬 Adding comment (cache will be invalidated)...`);
      return await Post.addComment(args.input, user.username);
    },
    likePost: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      console.log(`❤️ Liking post (cache will be invalidated)...`);
      return await Post.likePost(args.input.postId, user.username);
    },
    unlikePost: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      console.log(`💔 Unliking post (cache will be invalidated)...`);
      return await Post.unlikePost(args.input.postId, user.username);
    },
  },
};
