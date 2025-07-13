// front/app/src/screens/SearchScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLazyQuery, useMutation } from "@apollo/client";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../AuthContext";
import { SEARCH_USERS_QUERY, FOLLOW_USER_MUTATION } from "../graphql/queries";

export default function SearchScreen({ navigation }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const { user: currentUser } = useAuth();

  const [searchUsers, { loading, error }] = useLazyQuery(SEARCH_USERS_QUERY, {
    onCompleted: (data) => {
      setSearchResults(data.searchUsers || []);
    },
    onError: (error) => {
      Alert.alert("Search Error", error.message);
    },
  });

  const [followUser, { loading: followLoading }] = useMutation(FOLLOW_USER_MUTATION, {
    onCompleted: () => {
      Alert.alert("Success", "Follow status updated");
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
  });

  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      const timeoutId = setTimeout(() => {
        searchUsers({
          variables: { keyword: searchTerm.trim() },
        });
      }, 500);

      return () => clearTimeout(timeoutId);
    } else {
      setSearchResults([]);
    }
  }, [searchTerm, searchUsers]);

  const handleFollow = async (userId) => {
    if (!currentUser) return;

    try {
      await followUser({
        variables: {
          input: {
            followingId: userId,
          },
        },
      });
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  const renderUserItem = ({ item }) => {
    const isCurrentUser = item._id === currentUser?._id;

    return (
      <TouchableOpacity
        style={styles.userItem}
        onPress={() => navigation.navigate("Profile", { userId: item._id })}
      >
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name?.charAt(0).toUpperCase() || "U"}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userUsername}>@{item.username}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>
        </View>
        {!isCurrentUser && (
          <TouchableOpacity
            style={styles.followButton}
            onPress={() => handleFollow(item._id)}
            disabled={followLoading}
          >
            {followLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.followButtonText}>Follow</Text>
            )}
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            placeholderTextColor="#666"
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchTerm("")}
            >
              <Ionicons name="close" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading && searchTerm.length > 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1DA1F2" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error.message}</Text>
        </View>
      )}

      {searchTerm.length === 0 && (
        <View style={styles.placeholderContainer}>
          <Ionicons name="search" size={60} color="#333" />
          <Text style={styles.placeholderText}>Search for users</Text>
          <Text style={styles.placeholderSubtext}>
            Enter a name, username, or email to find users
          </Text>
        </View>
      )}

      {searchTerm.length > 0 && !loading && searchResults.length === 0 && (
        <View style={styles.noResultsContainer}>
          <Ionicons name="person-outline" size={60} color="#333" />
          <Text style={styles.noResultsText}>No users found</Text>
          <Text style={styles.noResultsSubtext}>
            Try searching with different keywords
          </Text>
        </View>
      )}

      {searchResults.length > 0 && (
        <FlatList
          data={searchResults}
          renderItem={renderUserItem}
          keyExtractor={(item) => item._id}
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
  },
  clearButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 16,
    textAlign: "center",
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  placeholderText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
  },
  placeholderSubtext: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  noResultsText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
  },
  noResultsSubtext: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },
  resultsList: {
    flex: 1,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#1DA1F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  userUsername: {
    color: "#666",
    fontSize: 14,
    marginTop: 2,
  },
  userEmail: {
    color: "#666",
    fontSize: 12,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: "#1DA1F2",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  followButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
});
