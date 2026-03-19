import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function TherapistSetup() {
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [sessionPrice, setSessionPrice] = useState(100);
  const [bio, setBio] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createTherapistProfile = useMutation(api.therapists.createTherapistProfile);

  const availableSpecialties = [
    "Anxiety", "Depression", "PTSD", "Addiction", "Relationships",
    "Grief", "Eating Disorders", "ADHD", "Bipolar", "OCD",
    "Trauma", "Family Therapy", "Couples Therapy", "Child Psychology"
  ];

  const availableLanguages = [
    "English", "Spanish", "French", "German", "Mandarin", "Japanese",
    "Portuguese", "Italian", "Russian", "Arabic"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseNumber || specialties.length === 0 || languages.length === 0 || !bio) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTherapistProfile({
        licenseNumber,
        specialties,
        languages,
        sessionPrice,
        bio,
      });
      toast.success("Therapist profile submitted for verification!");
    } catch (error) {
      toast.error("Failed to create therapist profile");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelection = (item: string, list: string[], setList: (list: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">
          Complete Your Therapist Profile
        </h2>
        <p className="text-gray-600 text-center mb-8">
          Please provide your professional information for verification
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* License Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              License Number *
            </label>
            <input
              type="text"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="Enter your professional license number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Specialties */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Specialties * (Select all that apply)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {availableSpecialties.map((specialty) => (
                <button
                  key={specialty}
                  type="button"
                  onClick={() => toggleSelection(specialty, specialties, setSpecialties)}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                    specialties.includes(specialty)
                      ? "bg-blue-100 text-blue-700 border border-blue-300"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {specialty}
                </button>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Languages * (Select all that you speak)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {availableLanguages.map((language) => (
                <button
                  key={language}
                  type="button"
                  onClick={() => toggleSelection(language, languages, setLanguages)}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                    languages.includes(language)
                      ? "bg-green-100 text-green-700 border border-green-300"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {language}
                </button>
              ))}
            </div>
          </div>

          {/* Session Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Price (per hour) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                type="number"
                value={sessionPrice}
                onChange={(e) => setSessionPrice(Number(e.target.value))}
                min="50"
                max="500"
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Recommended range: $75-$200 per hour
            </p>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Professional Bio *
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Describe your experience, approach, and what makes you unique as a therapist..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be visible to potential clients
            </p>
          </div>

          {/* Verification Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-medium text-yellow-800 mb-2">Verification Process</h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Your profile will be reviewed by our verification team</li>
              <li>• We may contact you for additional documentation</li>
              <li>• Verification typically takes 2-3 business days</li>
              <li>• You'll be notified once your profile is approved</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Submitting for Verification..." : "Submit for Verification"}
          </button>
        </form>
      </div>
    </div>
  );
}
