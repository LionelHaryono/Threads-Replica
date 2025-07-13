import Follow from "../models/Follow.js";

export const followTypeDefs = `#graphql
  type Follow {
    _id: ID!
    followerId: ID!
    followingId: ID!
    follower: User
    following: User
    createdAt: String
    updatedAt: String
  }

  input FollowInput {
    followingId: ID!
  }

  type Query {
    getFollowers(userId: ID!): [Follow]
    getFollowing(userId: ID!): [Follow]
  }

  type Mutation {
    followUser(input: FollowInput!): Follow
    unfollowUser(input: FollowInput!): String
  }
`;

export const followResolvers = {
  Query: {
    getFollowers: async function (_, args) {
      const { userId } = args;
      return await Follow.getFollowers(userId);
    },
    getFollowing: async function (_, args) {
      const { userId } = args;
      return await Follow.getFollowing(userId);
    },
  },
  Mutation: {
    followUser: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      return await Follow.followUser(user._id, args.input.followingId);
    },
    unfollowUser: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      return await Follow.unfollowUser(user._id, args.input.followingId);
    },
  },
  Follow: {
    follower: async function (parent) {
      return await Follow.getFollowerUser(parent.followerId);
    },
    following: async function (parent) {
      return await Follow.getFollowingUser(parent.followingId);
    },
  },
};
