// front/app/src/screens/ProfileScreen.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useQuery, useMutation } from "@apollo/client";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../AuthContext";
import { GET_USER_BY_ID_QUERY, FOLLOW_USER_MUTATION } from "../graphql/queries";

export default function ProfileScreen({ route, navigation }) {
  const { user: currentUser } = useAuth();
  const userId = route?.params?.userId || currentUser?._id;
  const isOwnProfile = userId === currentUser?._id;

  const { data, loading, error, refetch } = useQuery(GET_USER_BY_ID_QUERY, {
    variables: { id: userId },
    skip: !userId,
    fetchPolicy: "cache-and-network",
  });

  const [followUser, { loading: followLoading }] = useMutation(FOLLOW_USER_MUTATION, {
    onCompleted: () => {
      refetch();
      Alert.alert("Success", "Follow status updated");
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
  });

  const handleFollow = async () => {
    if (!currentUser || !data?.getUserById) return;

    try {
      await followUser({
        variables: {
          input: {
            followingId: data.getUserById._id,
          },
        },
      });
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1DA1F2" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading profile: {error.message}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!data?.getUserById) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>User not found</Text>
      </View>
    );
  }

  const user = data.getUserById;
  const isFollowing = user.followers?.some(follower => follower._id === currentUser?._id);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.name?.charAt(0).toUpperCase() || "U"}
            </Text>
          </View>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.username}>@{user.username}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{user.followers?.length || 0}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{user.following?.length || 0}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        {!isOwnProfile && (
          <TouchableOpacity
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={handleFollow}
            disabled={followLoading}
          >
            {followLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.followButtonText}>
                {isFollowing ? "Following" : "Follow"}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.listsContainer}>
        <Text style={styles.sectionTitle}>Followers ({user.followers?.length || 0})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.userList}>
            {user.followers?.map((follower) => (
              <TouchableOpacity
                key={follower._id}
                style={styles.userCard}
                onPress={() => navigation.push("Profile", { userId: follower._id })}
              >
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {follower.name?.charAt(0).toUpperCase() || "U"}
                  </Text>
                </View>
                <Text style={styles.userCardName} numberOfLines={1}>
                  {follower.name}
                </Text>
                <Text style={styles.userCardUsername} numberOfLines={1}>
                  @{follower.username}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <Text style={styles.sectionTitle}>Following ({user.following?.length || 0})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.userList}>
            {user.following?.map((following) => (
              <TouchableOpacity
                key={following._id}
                style={styles.userCard}
                onPress={() => navigation.push("Profile", { userId: following._id })}
              >
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {following.name?.charAt(0).toUpperCase() || "U"}
                  </Text>
                </View>
                <Text style={styles.userCardName} numberOfLines={1}>
                  {following.name}
                </Text>
                <Text style={styles.userCardUsername} numberOfLines={1}>
                  @{following.username}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#1DA1F2",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  profileSection: {
    padding: 20,
    alignItems: "center",
  },
  avatarContainer: {
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#1DA1F2",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 20,
  },
  name: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
  },
  username: {
    color: "#666",
    fontSize: 16,
    marginBottom: 5,
  },
  email: {
    color: "#666",
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  statItem: {
    alignItems: "center",
    marginHorizontal: 30,
  },
  statNumber: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  statLabel: {
    color: "#666",
    fontSize: 14,
  },
  followButton: {
    backgroundColor: "#1DA1F2",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: "#333",
  },
  followButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  listsContainer: {
    padding: 20,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    marginTop: 10,
  },
  userList: {
    flexDirection: "row",
    paddingBottom: 10,
  },
  userCard: {
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
    width: 120,
    alignItems: "center",
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#1DA1F2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  userAvatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  userCardName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
    textAlign: "center",
  },
  userCardUsername: {
    color: "#666",
    fontSize: 12,
    textAlign: "center",
  },
});
