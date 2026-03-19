import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function JournalEntry() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<number | undefined>(undefined);
  const [isPrivate, setIsPrivate] = useState(true);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const journalEntries = useQuery(api.mood.getJournalEntries, { limit: 10 });
  const createEntry = useMutation(api.mood.createJournalEntry);

  const suggestedTags = [
    "gratitude", "anxiety", "progress", "reflection", "goals",
    "relationships", "work", "family", "self-care", "therapy"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await createEntry({
        title: title || undefined,
        content,
        mood,
        isPrivate,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      });

      toast.success("Journal entry saved!");
      setTitle("");
      setContent("");
      setMood(undefined);
      setSelectedTags([]);
    } catch (error) {
      toast.error("Failed to save entry");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const getMoodEmoji = (score: number) => {
    if (score <= 2) return "😢";
    if (score <= 4) return "😔";
    if (score <= 6) return "😐";
    if (score <= 8) return "🙂";
    return "😊";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* New Entry Form */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-6">Write in Your Journal</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your entry a title..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Thoughts
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind? How are you feeling? What happened today?"
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Mood */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Current Mood (Optional)
            </label>
            <div className="flex items-center space-x-4">
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setMood(mood === score ? undefined : score)}
                    className={`w-10 h-10 rounded-full border-2 transition-colors ${
                      mood === score
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <span className="text-lg">{getMoodEmoji(score)}</span>
                  </button>
                ))}
              </div>
              {mood && (
                <span className="text-sm text-gray-600">
                  {mood}/10
                </span>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Tags (Optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    selectedTags.includes(tag)
                      ? "bg-blue-100 text-blue-700 border border-blue-300"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Privacy */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isPrivate"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="isPrivate" className="ml-2 text-sm text-gray-700">
              Keep this entry private (recommended)
            </label>
          </div>

          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Saving..." : "Save Entry"}
          </button>
        </form>
      </div>

      {/* Previous Entries */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Your Recent Entries</h3>
        
        {journalEntries && journalEntries.length > 0 ? (
          <div className="space-y-4">
            {journalEntries.map((entry) => (
              <div key={entry._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    {entry.title && (
                      <h4 className="font-medium text-gray-900 mb-1">{entry.title}</h4>
                    )}
                    <p className="text-sm text-gray-500">
                      {new Date(entry._creationTime).toLocaleDateString()} at{" "}
                      {new Date(entry._creationTime).toLocaleTimeString()}
                    </p>
                  </div>
                  {entry.mood && (
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{getMoodEmoji(entry.mood)}</span>
                      <span className="text-sm text-gray-600">{entry.mood}/10</span>
                    </div>
                  )}
                </div>
                
                <p className="text-gray-800 mb-3 line-clamp-3">{entry.content}</p>
                
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📝</span>
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">Start Your Journal</h4>
            <p className="text-gray-600">
              Writing can help you process thoughts and track your mental health journey.
            </p>
          </div>
        )}
      </div>

      {/* Journaling Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">Journaling Tips</h3>
        <div className="grid sm:grid-cols-2 gap-4 text-sm text-blue-700">
          <div>
            <p className="mb-2">• Write without judgment</p>
            <p className="mb-2">• Focus on your feelings</p>
            <p>• Be honest with yourself</p>
          </div>
          <div>
            <p className="mb-2">• Try to write regularly</p>
            <p className="mb-2">• Include gratitude</p>
            <p>• Note patterns over time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
