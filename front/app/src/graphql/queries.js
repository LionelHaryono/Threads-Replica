// front/src/graphql/queries.js
import { gql } from "@apollo/client";

// AUTH
export const LOGIN_QUERY = gql`
  query Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        _id
        name
        username
        email
      }
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      user {
        _id
        name
        username
        email
      }
    }
  }
`;

// POSTS dengan Aggregation Lookup
export const GET_POSTS_QUERY = gql`
  query GetPosts {
    getPosts {
      _id
      content
      tags
      imgUrl
      author {
        _id
        name
        username
      }
      comments {
        content
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
      likes {
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
      createdAt
    }
  }
`;

export const GET_POST_BY_ID_QUERY = gql`
  query GetPostById($id: ID!) {
    getPostById(id: $id) {
      _id
      content
      tags
      imgUrl
      author {
        _id
        name
        username
      }
      comments {
        content
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
      likes {
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
      createdAt
    }
  }
`;

export const CREATE_POST_MUTATION = gql`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      _id
      content
      tags
      imgUrl
      author {
        _id
        name
        username
      }
      createdAt
    }
  }
`;

export const ADD_COMMENT_MUTATION = gql`
  mutation AddComment($input: CommentInput!) {
    addComment(input: $input) {
      _id
      comments {
        content
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
    }
  }
`;

export const LIKE_POST_MUTATION = gql`
  mutation LikePost($input: LikeInput!) {
    likePost(input: $input) {
      _id
      likes {
        username
        user {
          _id
          name
          username
        }
        createdAt
      }
    }
  }
`;

// USER dengan Aggregation Lookup
export const GET_USER_BY_ID_QUERY = gql`
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      _id
      name
      username
      email
      followers {
        _id
        name
        username
      }
      following {
        _id
        name
        username
      }
      createdAt
    }
  }
`;

export const SEARCH_USERS_QUERY = gql`
  query SearchUsers($keyword: String!) {
    searchUsers(keyword: $keyword) {
      _id
      name
      username
      email
    }
  }
`;

// FOLLOW dengan Transaction
export const FOLLOW_USER_MUTATION = gql`
  mutation FollowUser($input: FollowInput!) {
    followUser(input: $input) {
      _id
      follower {
        _id
        name
        username
      }
      following {
        _id
        name
        username
      }
      createdAt
    }
  }
`;
