import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const categories = ["Electronics", "Accessories", "Bags", "Documents", "Clothing", "Other"];
const labelClass = "mb-2 block text-sm font-medium";

function EditReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [found, setFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Other",
    type: "Lost",
    location: "",
    date: "",
  });

  useEffect(() => {
    const fetchReport = async () => {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

      if (error) {
        setError("Report not found or you don't have permission to edit it.");
      } else {
        setForm({
          title: data.title || "",
          description: data.description || "",
          category: data.category || "Other",
          type: data.type || "Lost",
          location: data.location || "",
          date: data.event_date || "",
        });
        setPreview(data.image_url || "");
        setFound(true);
      }

      setLoading(false);
    };

    if (user) fetchReport();
  }, [id, user]);

  useEffect(() => {
    if (!imageFile) return;

    const url = URL.createObjectURL(imageFile);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim() ||
        !form.location.trim() || !form.date) {
      setError("Please complete all required fields.");
      return;
    }

    setSaving(true);
    setError("");

    let imageUrl = preview || null;

    try {
      if (imageFile) {
        const extension = imageFile.name.split(".").pop().toLowerCase();
        const imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("item-images")
          .upload(imagePath, imageFile, { contentType: imageFile.type, upsert: false });

        if (uploadError) throw uploadError;

        imageUrl = supabase.storage.from("item-images").getPublicUrl(imagePath).data.publicUrl;
      }

      const { error: updateError } = await supabase
        .from("items")
        .update({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          type: form.type,
          location: form.location.trim(),
          event_date: form.date,
          image_url: imageUrl,
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      alert("Report updated successfully!");
      navigate("/my-reports");
    } catch (err) {
      setError(err.message || "Unable to update report.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">
        Loading report...
      </div>
    );
  }

  return (
    <section className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-xl">
        <Link to="/my-reports" className="inline-flex items-center gap-1 text-sm text-link hover:underline">
          <ChevronLeft size={16} />
          My reports
        </Link>

        <h1 className="mt-6 text-center text-4xl">Edit report</h1>

        {error && <p role="alert" className="mt-6 text-center text-sm text-red-400">{error}</p>}

        {found && (
          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <label className="block">
              <span className={labelClass}>Type</span>
              <select name="type" value={form.type} onChange={handleChange} className="field">
                <option value="Lost">Lost</option>
                <option value="Found">Found</option>
              </select>
            </label>

            <label className="block">
              <span className={labelClass}>Item name</span>
              <input name="title" value={form.title} onChange={handleChange} maxLength={100} required className="field" />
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
              <textarea name="description" value={form.description} onChange={handleChange} rows="4" maxLength={2000} required className="field resize-none" />
            </label>

            <label className="block">
              <span className={labelClass}>Location</span>
              <input name="location" value={form.location} onChange={handleChange} maxLength={200} required className="field" />
            </label>

            <label className="block">
              <span className={labelClass}>Date</span>
              <input type="date" name="date" value={form.date} onChange={handleChange} max={new Date().toLocaleDateString("en-CA")} required className="field" />
            </label>

            <label className="card flex cursor-pointer flex-col items-center gap-3 p-6 focus-within:outline-3 focus-within:outline-link">
              {preview && <img src={preview} alt="Item preview" className="h-56 w-full rounded-xl object-contain" />}
              <span className="text-sm text-link">Choose a new photo</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="sr-only" />
            </label>

            <button type="submit" disabled={saving} className="btn btn-primary w-full py-3">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default EditReport;