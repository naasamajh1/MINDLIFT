import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, Plus, X, Send, Trash2 } from "lucide-react";

const TOPICS = ["All Topics", "Anxiety", "Depression", "Job Stress", "Self-care", "Relationships", "Mindfulness"];

const TOPIC_COLORS: Record<string, string> = {
  Anxiety: "text-purple-600 bg-purple-50",
  Depression: "text-blue-600 bg-blue-50",
  "Job Stress": "text-orange-600 bg-orange-50",
  "Self-care": "text-emerald-600 bg-emerald-50",
  Relationships: "text-pink-600 bg-pink-50",
  Mindfulness: "text-teal-600 bg-teal-50",
};

const AVATAR_COLORS = [
  "bg-indigo-500", "bg-teal-500", "bg-purple-500", "bg-amber-500",
  "bg-pink-500", "bg-emerald-500", "bg-rose-500", "bg-cyan-500",
];

export function ChatRooms() {
  const [selectedTopic, setSelectedTopic] = useState("All Topics");
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostTopic, setNewPostTopic] = useState("Anxiety");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostAnonymous, setNewPostAnonymous] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const posts = useQuery(api.community.getPosts, {
    topic: selectedTopic === "All Topics" ? undefined : selectedTopic,
  });
  const createPost = useMutation(api.community.createPost);
  const toggleLike = useMutation(api.community.toggleLike);
  const deletePost = useMutation(api.community.deletePost);
  const currentUser = useQuery(api.users.getCurrentUser);

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      toast.error("Please write something before posting.");
      return;
    }
    setIsPosting(true);
    try {
      await createPost({
        topic: newPostTopic,
        content: newPostContent.trim(),
        isAnonymous: newPostAnonymous,
      });
      toast.success("Post shared with the community! 💙");
      setNewPostContent("");
      setNewPostAnonymous(false);
      setShowNewPost(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to create post");
    } finally {
      setIsPosting(false);
    }
  };

  const handleToggleLike = async (postId: any) => {
    try {
      await toggleLike({ postId });
    } catch {
      toast.error("Failed to like post");
    }
  };

  const handleDeletePost = async (postId: any) => {
    try {
      await deletePost({ postId });
      toast.success("Post deleted");
    } catch {
      toast.error("Failed to delete post");
    }
  };

  function timeAgo(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Community</h2>
          <p className="text-gray-500 text-sm mt-0.5">Safe, moderated spaces to connect and share</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.a
            href="https://incognichat-5gre.onrender.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 hover:text-indigo-600 hover:border-indigo-300 transition-colors text-sm font-semibold rounded-xl shadow-sm"
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            <MessageCircle size={16} /> Chat with users
          </motion.a>
          <motion.button
            onClick={() => setShowNewPost(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            <Plus size={16} /> New Post
          </motion.button>
        </div>
      </div>

      {/* Topic filter tabs */}
      <div className="flex gap-2 flex-wrap border-b border-gray-100 pb-3">
        {TOPICS.map((t) => (
          <motion.button key={t} onClick={() => setSelectedTopic(t)}
            className={`px-4 py-2 text-sm font-medium transition-all rounded-lg ${
              selectedTopic === t
                ? "text-indigo-600 bg-indigo-50 border border-indigo-100"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          >{t}</motion.button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {posts === undefined ? (
          // Loading
          <div className="flex justify-center py-12">
            <motion.div className="rounded-full h-10 w-10 border-4 border-t-indigo-600 border-r-blue-600 border-b-cyan-500 border-l-transparent"
              animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
          </div>
        ) : posts.length === 0 ? (
          // Empty
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-gray-900 font-semibold text-base mb-1">No posts yet</p>
            <p className="text-gray-400 text-sm mb-4">Be the first to share something with the community!</p>
            <motion.button
              onClick={() => setShowNewPost(true)}
              className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            >
              Create a Post
            </motion.button>
          </div>
        ) : (
          // Render posts
          posts.map((post, i) => {
            const avatarColor = AVATAR_COLORS[
              (post.displayName || "A").charCodeAt(0) % AVATAR_COLORS.length
            ];
            const topicStyle = TOPIC_COLORS[post.topic] || "text-indigo-600 bg-indigo-50";
            const isLiked = currentUser && post.likedBy.includes(currentUser._id);
            const isOwner = currentUser && post.authorId === currentUser._id;

            return (
              <motion.div key={post._id}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                whileHover={{ boxShadow: "0 6px 20px rgba(0,0,0,0.06)" }}>
                {/* Post header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${avatarColor} rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                      {(post.displayName || "A").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900 text-sm">
                          {post.isAnonymous ? (post.displayName || "Anonymous") : (post.author?.name || post.author?.anonymousUsername || post.displayName || "User")}
                        </span>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-gray-400 text-xs">{timeAgo(post._creationTime)}</span>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${topicStyle}`}>{post.topic}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.isAnonymous && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
                        Anonymous
                      </span>
                    )}
                    {isOwner && (
                      <motion.button
                        onClick={() => handleDeletePost(post._id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                        whileTap={{ scale: 0.9 }}
                        title="Delete post"
                      >
                        <Trash2 size={14} />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Post content */}
                <p className="text-gray-700 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>

                {/* Actions */}
                <div className="flex items-center gap-5">
                  <motion.button
                    onClick={() => handleToggleLike(post._id)}
                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                      isLiked ? "text-red-500" : "text-gray-500 hover:text-red-500"
                    }`}
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }}>
                    <Heart size={16} className={isLiked ? "fill-red-500" : ""} />
                    {post.likesCount} {post.likesCount === 1 ? "Like" : "Likes"}
                  </motion.button>

                  <button className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors">
                    <MessageCircle size={16} /> {post.commentsCount} Comments
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* New Post Modal */}
      <AnimatePresence>
        {showNewPost && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowNewPost(false)}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-gray-900">Create a new post</h3>
                <motion.button onClick={() => setShowNewPost(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-all"
                  whileTap={{ scale: 0.9 }}>
                  <X size={16} />
                </motion.button>
              </div>

              {/* Topic */}
              <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Topic</label>
              <select
                value={newPostTopic}
                onChange={(e) => setNewPostTopic(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm mb-4 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
              >
                {TOPICS.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
              </select>

              {/* Content */}
              <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Your message</label>
              <textarea
                rows={5}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share what's on your mind... This is a safe space 💙"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm resize-none outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 mb-4 transition-all"
              />

              {/* Anonymous toggle */}
              <label className="flex items-center gap-3 mb-5 cursor-pointer select-none">
                <div
                  className={`relative w-10 h-6 rounded-full transition-colors ${
                    newPostAnonymous ? "bg-indigo-600" : "bg-gray-200"
                  }`}
                  onClick={() => setNewPostAnonymous(!newPostAnonymous)}
                >
                  <motion.div
                    className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
                    animate={{ x: newPostAnonymous ? 16 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  />
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Post anonymously</span>
                  <p className="text-xs text-gray-400">Your identity will be hidden from other users</p>
                </div>
              </label>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowNewPost(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleCreatePost}
                  disabled={!newPostContent.trim() || isPosting}
                  className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  whileHover={newPostContent.trim() && !isPosting ? { scale: 1.02 } : {}}
                  whileTap={{ scale: 0.97 }}
                >
                  <Send size={14} />
                  {isPosting ? "Posting..." : "Post"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
