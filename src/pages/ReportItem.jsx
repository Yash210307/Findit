import { useState, useEffect } from "react";
import { ImagePlus } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  type: "Lost",
  title: "",
  category: "Electronics",
  description: "",
  location: "",
  date: "",
};

const categories = ["Electronics", "Accessories", "Bags", "Documents", "Clothing", "Other"];
const labelClass = "mb-2 block text-sm font-medium";

function ReportItem() {
  const { user } = useAuth();

  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];

    setImage(null);
    setPreview("");
    setError("");

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formElement = e.target;

    setError("");
    setSuccess("");

    if (!user) {
      setError("Please login before reporting an item.");
      return;
    }

    if (!image) {
      setError("Please select an image.");
      return;
    }

    if (!form.date || !form.title.trim() ||
        !form.description.trim() || !form.location.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);
    let uploadedPath = null;

    try {
      const extension = image.name.split(".").pop().toLowerCase();
      const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("item-images")
        .upload(filePath, image, { contentType: image.type, upsert: false });

      if (uploadError) throw uploadError;

      uploadedPath = filePath;

      const { data: publicUrlData } = supabase.storage
        .from("item-images")
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from("items")
        .insert({
          user_id: user.id,
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          type: form.type,
          location: form.location.trim(),
          event_date: form.date,
          image_url: publicUrlData.publicUrl,
        })
        .select();

      if (insertError) throw insertError;

      setSuccess("Your item has been reported successfully!");
      setForm(emptyForm);
      setImage(null);
      setPreview("");
      formElement.reset();
    } catch (err) {
      console.error("Report submission failed:", err);
      setError(err.message || "Unable to submit your report.");

      // Remove uploaded image if database insertion failed.
      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from("item-images")
          .remove([uploadedPath]);

        if (cleanupError) console.error("Image cleanup error:", cleanupError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-5 py-16">
      <div className="mx-auto max-w-xl">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl">Report an item</h1>
          <p className="mt-4 text-lg text-muted">
            A few details can help it get home.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div className="grid grid-cols-2 rounded-full bg-surface p-1">
            {["Lost", "Found"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setForm({ ...form, type })}
                aria-pressed={form.type === type}
                className={`rounded-full py-2 text-sm transition-colors ${
                  form.type === type ? "bg-white/15 text-ink" : "text-muted hover:text-ink"
                }`}
              >
                I {type.toLowerCase()} something
              </button>
            ))}
          </div>

          <label className="block">
            <span className={labelClass}>Item name</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Black wallet"
              maxLength={100}
              required
              className="field"
            />
          </label>

          <label className="block">
            <span className={labelClass}>Category</span>
            <select name="category" value={form.category} onChange={handleChange} className="field">
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelClass}>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              maxLength={2000}
              required
              placeholder="Colour, brand and identifying features"
              className="field resize-none"
            />
          </label>

          <label className="block">
            <span className={labelClass}>Location</span>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Sitabuldi, Nagpur"
              maxLength={200}
              required
              className="field"
            />
          </label>

          <label className="block">
            <span className={labelClass}>Date lost or found</span>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              max={today}
              required
              className="field"
            />
          </label>

          <div>
            <span className={labelClass}>Photo</span>
            <label className="card flex cursor-pointer flex-col items-center gap-2 p-8 text-center focus-within:outline-3 focus-within:outline-link">
              {preview ? (
                <img src={preview} alt="Item preview" className="h-64 w-full rounded-xl object-contain" />
              ) : (
                <ImagePlus size={36} strokeWidth={1.5} className="text-muted" />
              )}
              <span className="text-sm text-link">
                {preview ? "Change photo" : "Choose a photo"}
              </span>
              <span className="text-xs text-muted">
                {image ? image.name : "JPG, PNG or WEBP, up to 5 MB"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImage}
                className="sr-only"
              />
            </label>
          </div>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {success && <p role="status" className="text-sm text-green-400">{success}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading ? "Submitting..." : "Submit report"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ReportItem;