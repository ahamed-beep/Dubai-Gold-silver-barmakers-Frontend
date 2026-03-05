import { useState, useEffect } from "react";
import { supabase } from "../../api/supabaseClient";
import { toast } from "react-toastify";
import { Plus, Edit, Trash2, Image as ImageIcon, X } from "lucide-react";

export default function DealersList() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: "", city: "", address: "", phone: "", email: "", website: "", image_url: "", is_active: true,
  });

  const fetchDealers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("authorized_dealers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Failed to load dealers");
    else setDealers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDealers(); }, []);

  const resetForm = () => {
    setFormData({ name: "", city: "", address: "", phone: "", email: "", website: "", image_url: "", is_active: true });
    setEditingId(null);
    setShowForm(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fileName = `dealers/${Date.now()}-${file.name}`;
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from("dealer-images")
        .upload(fileName, file);
      if (uploadErr) throw uploadErr;

      const { data: { publicUrl } } = supabase.storage
        .from("dealer-images")
        .getPublicUrl(uploadData.path);

      setFormData((prev) => ({ ...prev, image_url: publicUrl }));
      toast.success("Image uploaded");
    } catch (err) {
      toast.error("Image upload failed");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Dealer name is required");
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const payload = {
        name: formData.name.trim(),
        city: formData.city.trim() || null,
        address: formData.address.trim() || null,
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        website: formData.website.trim() || null,
        image_url: formData.image_url || null,
        is_active: formData.is_active,
      };

      if (editingId) {
        const { error } = await supabase.from("authorized_dealers").update(payload).eq("id", editingId);
        if (error) throw error;
        toast.success("Dealer updated");
      } else {
        const { error } = await supabase.from("authorized_dealers").insert({ ...payload, created_by: user?.id });
        if (error) throw error;
        toast.success("Dealer added");
      }
      resetForm();
      fetchDealers();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
  };

  const startEdit = (dealer) => {
    setEditingId(dealer.id);
    setFormData({
      name: dealer.name || "",
      city: dealer.city || "",
      address: dealer.address || "",
      phone: dealer.phone || "",
      email: dealer.email || "",
      website: dealer.website || "",
      image_url: dealer.image_url || "",
      is_active: dealer.is_active ?? true,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this dealer?")) return;
    const { error } = await supabase.from("authorized_dealers").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Dealer deleted");
      setDealers((prev) => prev.filter((d) => d.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Authorized Dealers</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium text-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Dealer
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{editingId ? "Edit Dealer" : "Add New Dealer"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="Dealer name" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="City" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="Full address" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="Phone" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-gray-400">(optional)</span></label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="Email" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Website <span className="text-gray-400">(optional)</span></label>
              <input type="text" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400" placeholder="https://..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image <span className="text-gray-400">(optional)</span></label>
              <div className="flex items-center gap-3 flex-wrap">
                {formData.image_url && (
                  <div className="relative inline-block">
                    <img src={formData.image_url} alt="Preview" className="w-16 h-16 rounded-lg object-cover border" />
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, image_url: "" }))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center bg-red-500 text-white rounded-full hover:bg-red-600 text-xs"
                      title="Remove image"
                      aria-label="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                  <ImageIcon className="w-4 h-4" />
                  {uploading ? "Uploading..." : "Upload"}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                </label>
              </div>
            </div>
            <div className="flex items-center gap-3 md:col-span-2">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
                <span className="ml-3 text-sm font-medium text-gray-700">Active</span>
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button type="submit" className="px-5 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium text-sm transition-colors">
              {editingId ? "Update" : "Add"} Dealer
            </button>
            <button type="button" onClick={resetForm} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition-colors">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dealers.map((d) => (
          <div key={d.id} className={`bg-white rounded-xl border p-5 ${d.is_active ? "border-gray-200" : "border-red-200 opacity-70"}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {d.image_url ? (
                  <img src={d.image_url} alt={d.name} className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ImageIcon className="w-5 h-5 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-gray-900">{d.name}</h3>
                  <p className="text-xs text-gray-500">{d.city || "No city"}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${d.is_active ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                {d.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            {d.address && <p className="text-xs text-gray-500 mb-2">{d.address}</p>}

            <div className="space-y-1 text-xs text-gray-600 mb-3">
              {d.phone && <p>Phone: {d.phone}</p>}
              {d.email && <p>Email: {d.email}</p>}
              {d.website && <p>Web: <a href={d.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{d.website}</a></p>}
            </div>

            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <button onClick={() => startEdit(d)} className="p-1.5 hover:bg-gray-100 rounded" title="Edit">
                <Edit className="w-3.5 h-3.5 text-gray-500" />
              </button>
              <button onClick={() => handleDelete(d.id)} className="p-1.5 hover:bg-red-50 rounded" title="Delete">
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          </div>
        ))}
        {dealers.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">No dealers added yet</div>
        )}
      </div>
    </div>
  );
}
