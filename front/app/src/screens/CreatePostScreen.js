// front/app/src/screens/CreatePostScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useMutation } from "@apollo/client";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../AuthContext";
import { CREATE_POST_MUTATION, GET_POSTS_QUERY } from "../graphql/queries";

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const { user } = useAuth();

  const [createPost, { loading }] = useMutation(CREATE_POST_MUTATION, {
    onCompleted: (data) => {
      Alert.alert("Success", "Post created successfully!", [
        {
          text: "OK",
          onPress: () => {
            navigation.navigate("Home");
          },
        },
      ]);
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
    refetchQueries: [{ query: GET_POSTS_QUERY }],
  });

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert("Error", "Please enter some content for your post");
      return;
    }

    if (!user) {
      Alert.alert("Error", "You must be logged in to create a post");
      return;
    }

    try {
      const tagsArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await createPost({
        variables: {
          input: {
            content: content.trim(),
            tags: tagsArray,
            imgUrl: imgUrl.trim() || null,
          },
        },
      });
    } catch (error) {
      console.error("Create post error:", error);
    }
  };

  const isSubmitDisabled = !content.trim() || loading;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Post</Text>
        <TouchableOpacity
          style={[styles.postButton, isSubmitDisabled && styles.postButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitDisabled}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.postButtonText}>Post</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userUsername}>@{user?.username}</Text>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Content *</Text>
            <TextInput
              style={styles.contentInput}
              placeholder="What's happening?"
              placeholderTextColor="#666"
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              maxLength={280}
            />
            <Text style={styles.characterCount}>
              {content.length}/280
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Tags (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter tags separated by commas (e.g., tech, react, javascript)"
              placeholderTextColor="#666"
              value={tags}
              onChangeText={setTags}
              autoCorrect={false}
              autoCapitalize="none"
            />
            <Text style={styles.helperText}>
              Tags help others discover your post
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Image URL (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com/image.jpg"
              placeholderTextColor="#666"
              value={imgUrl}
              onChangeText={setImgUrl}
              autoCorrect={false}
              autoCapitalize="none"
              keyboardType="url"
            />
            <Text style={styles.helperText}>
              Add an image to make your post more engaging
            </Text>
          </View>
        </View>

        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>Preview</Text>
          <View style={styles.postPreview}>
            <View style={styles.previewHeader}>
              <View style={styles.previewAvatar}>
                <Text style={styles.previewAvatarText}>
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </Text>
              </View>
              <View style={styles.previewUserInfo}>
                <Text style={styles.previewUserName}>{user?.name}</Text>
                <Text style={styles.previewUserUsername}>@{user?.username}</Text>
              </View>
            </View>
            <Text style={styles.previewContent}>
              {content.trim() || "Your post content will appear here..."}
            </Text>
            {tags.trim() && (
              <View style={styles.previewTags}>
                {tags.split(",").map((tag, index) => (
                  <Text key={index} style={styles.previewTag}>
                    #{tag.trim()}
                  </Text>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  cancelButton: {
    padding: 5,
  },
  cancelText: {
    color: "#1DA1F2",
    fontSize: 16,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  postButton: {
    backgroundColor: "#1DA1F2",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: "center",
  },
  postButtonDisabled: {
    backgroundColor: "#333",
  },
  postButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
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
  form: {
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    fontSize: 16,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  contentInput: {
    backgroundColor: "#111",
    color: "#fff",
    fontSize: 16,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    height: 120,
  },
  characterCount: {
    color: "#666",
    fontSize: 12,
    textAlign: "right",
    marginTop: 5,
  },
  helperText: {
    color: "#666",
    fontSize: 12,
    marginTop: 5,
  },
  previewContainer: {
    marginTop: 20,
  },
  previewTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  postPreview: {
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  previewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1DA1F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  previewAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  previewUserInfo: {
    flex: 1,
  },
  previewUserName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  previewUserUsername: {
    color: "#666",
    fontSize: 12,
  },
  previewContent: {
    color: "#fff",
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 10,
  },
  previewTags: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  previewTag: {
    color: "#1DA1F2",
    fontSize: 14,
    marginRight: 10,
    marginBottom: 5,
  },
});
