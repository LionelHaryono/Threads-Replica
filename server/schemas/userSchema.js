import User from "../models/User.js";
import jwt from "jsonwebtoken";

export const userTypeDefs = `#graphql
 type User {
    _id: ID!
    name: String!
    username: String!
    email: String!
    followers: [User]
    following: [User]
    createdAt: String
    updatedAt: String
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    name: String!
    username: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type Query {
    getProfile: User
    getUserById(id: ID!): User
    getUserByUsername(username: String!): User
    searchUsers(keyword: String!): [User]
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload
    login(input: LoginInput!): AuthPayload
  }
`;

export const userResolvers = {
  Query: {
    getProfile: async function (_, args, contextValue) {
      const user = await contextValue.authN();
      return user;
    },
    getUserById: async function (_, args) {
      const { id } = args;
      return await User.getUserById(id);
    },
    getUserByUsername: async function (_, args) {
      const { username } = args;
      return await User.getUserByUsername(username);
    },
    searchUsers: async function (_, args) {
      const { keyword } = args;
      return await User.searchUsers(keyword);
    },
  },
  Mutation: {
    register: async function (_, args) {
      const user = await User.register(args.input);
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      delete user.password;
      return { token, user };
    },
    login: async function (_, args) {
      const user = await User.login(args.input.email, args.input.password);
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      delete user.password;
      return { token, user };
    },
  },
};
