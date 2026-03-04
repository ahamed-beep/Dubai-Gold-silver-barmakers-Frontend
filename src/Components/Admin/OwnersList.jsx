import { useState, useEffect, Fragment } from "react";
import { supabase } from "../../api/supabaseClient";
import { toast } from "react-toastify";
import { Search, Edit, Save, X, ChevronDown, ChevronUp } from "lucide-react";

export default function OwnersList() {
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [ownerMetals, setOwnerMetals] = useState({});

  const [metalsCount, setMetalsCount] = useState({});

  const fetchOwners = async () => {
    setLoading(true);
    const { data: ownersData, error } = await supabase
      .from("owners")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load owners");
      setLoading(false);
      return;
    }
    setOwners(ownersData || []);

    const { data: metalsData } = await supabase.from("metals").select("owner_id");
    const counts = (metalsData || []).reduce((acc, m) => {
      acc[m.owner_id] = (acc[m.owner_id] || 0) + 1;
      return acc;
    }, {});
    setMetalsCount(counts);
    setLoading(false);
  };

  useEffect(() => { fetchOwners(); }, []);

  const toggleExpand = async (ownerId) => {
    if (expandedId === ownerId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(ownerId);

    if (!ownerMetals[ownerId]) {
      const { data } = await supabase
        .from("metals_with_details")
        .select("*")
        .eq("owner_id", ownerId)
        .order("created_at", { ascending: false });
      setOwnerMetals((prev) => ({ ...prev, [ownerId]: data || [] }));
    }
  };

  const startEdit = (owner) => {
    setEditingId(owner.id);
    setEditData({
      full_name: owner.full_name || "",
      phone: owner.phone || "",
      city: owner.city || "",
    });
  };

  const saveEdit = async () => {
    const { error } = await supabase
      .from("owners")
      .update({
        full_name: editData.full_name,
        phone: editData.phone,
        city: editData.city,
      })
      .eq("id", editingId);

    if (error) {
      toast.error("Failed to update");
    } else {
      toast.success("Owner updated");
      setEditingId(null);
      fetchOwners();
    }
  };

  const filtered = owners.filter((o) => {
    const term = searchTerm.toLowerCase();
    return (
      !term ||
      o.serial_number?.toLowerCase().includes(term) ||
      o.full_name?.toLowerCase().includes(term) ||
      o.city?.toLowerCase().includes(term) ||
      o.phone?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">All Owners</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by serial, name, city, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <span className="text-sm text-gray-500">{filtered.length} owners</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Serial #", "Full Name", "Phone", "City", "Metals Count", "Created At", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((o) => (
                <Fragment key={o.id}>
                  <tr className="hover:bg-gray-50">
                    {editingId === o.id ? (
                      <>
                        <td className="px-4 py-3 font-medium text-gray-900">{o.serial_number}</td>
                        <td className="px-4 py-3">
                          <input value={editData.full_name} onChange={(e) => setEditData({ ...editData, full_name: e.target.value })} className="border rounded px-2 py-1 text-xs w-full" />
                        </td>
                        <td className="px-4 py-3">
                          <input value={editData.phone} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} className="border rounded px-2 py-1 text-xs w-full" />
                        </td>
                        <td className="px-4 py-3">
                          <input value={editData.city} onChange={(e) => setEditData({ ...editData, city: e.target.value })} className="border rounded px-2 py-1 text-xs w-full" />
                        </td>
                        <td className="px-4 py-3 text-gray-600">{metalsCount[o.id] ?? 0}</td>
                        <td className="px-4 py-3 text-gray-500">{o.created_at?.slice(0, 10)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={saveEdit} className="p-1.5 bg-green-100 hover:bg-green-200 rounded"><Save className="w-3.5 h-3.5 text-green-700" /></button>
                            <button onClick={() => setEditingId(null)} className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded"><X className="w-3.5 h-3.5 text-gray-600" /></button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 font-medium text-gray-900">{o.serial_number}</td>
                        <td className="px-4 py-3 text-gray-700">{o.full_name}</td>
                        <td className="px-4 py-3 text-gray-600">{o.phone || "-"}</td>
                        <td className="px-4 py-3 text-gray-600">{o.city || "-"}</td>
                        <td className="px-4 py-3 text-gray-600">{metalsCount[o.id] ?? 0}</td>
                        <td className="px-4 py-3 text-gray-500">{o.created_at?.slice(0, 10)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => startEdit(o)} className="p-1.5 hover:bg-gray-100 rounded" title="Edit"><Edit className="w-3.5 h-3.5 text-gray-500" /></button>
                            <button onClick={() => toggleExpand(o.id)} className="p-1.5 hover:bg-gray-100 rounded" title="View metals">
                              {expandedId === o.id ? <ChevronUp className="w-3.5 h-3.5 text-gray-500" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500" />}
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                  {expandedId === o.id && (
                    <tr>
                      <td colSpan={7} className="bg-gray-50 px-8 py-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Linked Metals</p>
                        {ownerMetals[o.id]?.length > 0 ? (
                          <div className="space-y-2">
                            {ownerMetals[o.id].map((m) => (
                              <div key={m.id} className="bg-white rounded-lg border border-gray-200 px-4 py-2 flex flex-wrap gap-4 text-xs text-gray-600">
                                <span><strong>Type:</strong> {m.metal_type}</span>
                                <span><strong>Weight:</strong> {m.weight} {m.weight_type}</span>
                                <span><strong>Purity:</strong> {m.purity}</span>
                                <span><strong>Origin:</strong> {m.origin || "-"}</span>
                                <span><strong>Date:</strong> {m.production_date || "-"}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">No metals linked to this owner</p>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No owners found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
