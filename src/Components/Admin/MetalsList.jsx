import { useState, useEffect } from "react";
import { supabase } from "../../api/supabaseClient";
import { toast } from "react-toastify";
import { Search, Edit, Trash2, X, Save } from "lucide-react";

const WEIGHT_TYPES = ["Tola", "Gram", "Kilo", "Ounce"];
const METAL_TYPES = ["GOLD", "SILVER", "PLATINUM", "COPPER", "OTHERS"];

export default function MetalsList() {
  const [metals, setMetals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [metalTypeFilter, setMetalTypeFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const fetchMetals = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("metals_with_details")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load metals");
      console.error(error);
    } else {
      setMetals(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchMetals(); }, []);

  const filtered = metals.filter((m) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      m.serial_number?.toLowerCase().includes(term) ||
      m.owner_name?.toLowerCase().includes(term) ||
      m.origin?.toLowerCase().includes(term) ||
      m.username?.toLowerCase().includes(term) ||
      m.owner_city?.toLowerCase().includes(term);

    const matchesMetal =
      metalTypeFilter === "all" || m.metal_type?.toLowerCase() === metalTypeFilter.toLowerCase();

    return matchesSearch && matchesMetal;
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this metal entry?")) return;
    const { error } = await supabase.from("metals").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete");
    } else {
      toast.success("Deleted successfully");
      setMetals((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const startEdit = (metal) => {
    setEditingId(metal.id);
    setEditData({
      origin: metal.origin || "",
      production_date: metal.production_date || "",
      metal_type: metal.metal_type || "GOLD",
      weight_type: metal.weight_type || "Tola",
      weight: metal.weight || "",
      purity: metal.purity || "",
      username: metal.username || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async () => {
    const { error } = await supabase
      .from("metals")
      .update({
        origin: editData.origin || null,
        production_date: editData.production_date || null,
        metal_type: editData.metal_type,
        weight_type: editData.weight_type,
        weight: parseFloat(editData.weight) || 0,
        purity: parseFloat(editData.purity) || 0,
        username: editData.username || null,
      })
      .eq("id", editingId);

    if (error) {
      toast.error("Failed to update");
    } else {
      toast.success("Updated successfully");
      setEditingId(null);
      fetchMetals();
    }
  };

  const badgeColor = (type) => {
    const colors = {
      gold: "bg-yellow-50 text-yellow-700",
      silver: "bg-gray-100 text-gray-700",
      platinum: "bg-purple-50 text-purple-700",
      copper: "bg-orange-50 text-orange-700",
    };
    return colors[type?.toLowerCase()] || "bg-gray-50 text-gray-600";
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
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">All Metals</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by serial, owner, origin, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
          </div>
          <select
            value={metalTypeFilter}
            onChange={(e) => setMetalTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
          >
            <option value="all">All Metal Types</option>
            {METAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <span className="text-sm text-gray-500">{filtered.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Serial #", "Owner Name", "Metal Type", "Weight", "Weight Type", "Purity", "Origin", "Production Date", "City", "Created At", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  {editingId === m.id ? (
                    <>
                      <td className="px-4 py-3 font-medium text-gray-900">{m.serial_number}</td>
                      <td className="px-4 py-3 text-gray-700">{m.owner_name}</td>
                      <td className="px-4 py-3">
                        <select value={editData.metal_type} onChange={(e) => setEditData({ ...editData, metal_type: e.target.value })} className="border rounded px-2 py-1 text-xs bg-white">
                          {METAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input type="number" step="0.01" value={editData.weight} onChange={(e) => setEditData({ ...editData, weight: e.target.value })} className="border rounded px-2 py-1 w-20 text-xs" />
                      </td>
                      <td className="px-4 py-3">
                        <select value={editData.weight_type} onChange={(e) => setEditData({ ...editData, weight_type: e.target.value })} className="border rounded px-1 py-1 text-xs bg-white">
                          {WEIGHT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input type="number" step="0.01" value={editData.purity} onChange={(e) => setEditData({ ...editData, purity: e.target.value })} className="border rounded px-2 py-1 w-20 text-xs" />
                      </td>
                      <td className="px-4 py-3">
                        <input type="text" value={editData.origin} onChange={(e) => setEditData({ ...editData, origin: e.target.value })} className="border rounded px-2 py-1 w-24 text-xs" />
                      </td>
                      <td className="px-4 py-3">
                        <input type="date" value={editData.production_date} onChange={(e) => setEditData({ ...editData, production_date: e.target.value })} className="border rounded px-2 py-1 text-xs" />
                      </td>
                      <td className="px-4 py-3 text-gray-600">{m.owner_city || "-"}</td>
                      <td className="px-4 py-3 text-gray-500">{m.created_at?.slice(0, 10) || "-"}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={saveEdit} className="p-1.5 bg-green-100 hover:bg-green-200 rounded" title="Save">
                            <Save className="w-3.5 h-3.5 text-green-700" />
                          </button>
                          <button onClick={cancelEdit} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded" title="Cancel">
                            <X className="w-3.5 h-3.5 text-gray-600" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 font-medium text-gray-900">{m.serial_number}</td>
                      <td className="px-4 py-3 text-gray-700">{m.owner_name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${badgeColor(m.metal_type)}`}>{m.metal_type}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{m.weight}</td>
                      <td className="px-4 py-3 text-gray-700">{m.weight_type}</td>
                      <td className="px-4 py-3 text-gray-700">{m.purity}</td>
                      <td className="px-4 py-3 text-gray-600">{m.origin || "-"}</td>
                      <td className="px-4 py-3 text-gray-600">{m.production_date || "-"}</td>
                      <td className="px-4 py-3 text-gray-600">{m.owner_city || "-"}</td>
                      <td className="px-4 py-3 text-gray-500">{m.created_at?.slice(0, 10) || "-"}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => startEdit(m)} className="p-1.5 hover:bg-gray-100 rounded" title="Edit">
                            <Edit className="w-3.5 h-3.5 text-gray-500" />
                          </button>
                          <button onClick={() => handleDelete(m.id)} className="p-1.5 hover:bg-red-50 rounded" title="Delete">
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-gray-400">No metals found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
