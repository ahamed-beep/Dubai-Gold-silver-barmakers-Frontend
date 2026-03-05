import { useState, useEffect } from "react";
import { supabase } from "../api/supabaseClient";
import { X, MapPin, Phone, Mail, Globe, Image as ImageIcon } from "lucide-react";

export default function AuthorizedDealers({ onClose }) {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDealers = async () => {
      const { data } = await supabase
        .from("authorized_dealers")
        .select("*")
        .eq("is_active", true)
        .order("city", { ascending: true });
      setDealers(data || []);
      setLoading(false);
    };
    fetchDealers();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = "unset"; };
  }, []);

  const grouped = dealers.reduce((acc, d) => {
    const city = d.city || "Other";
    if (!acc[city]) acc[city] = [];
    acc[city].push(d);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-white w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900">Authorized Dealers</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto p-6" style={{ maxHeight: "calc(85vh - 60px)" }}>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500" />
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <p className="text-center text-gray-400 py-12">No authorized dealers available</p>
          ) : (
            Object.entries(grouped).map(([city, list]) => (
              <div key={city} className="mb-8 last:mb-0">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {city}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {list.map((d) => (
                    <div key={d.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
                      <div className="flex items-start gap-3 mb-3">
                        {d.image_url ? (
                          <img src={d.image_url} alt={d.name} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <ImageIcon className="w-6 h-6 text-gray-300" />
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold text-gray-900">{d.name}</h4>
                          {d.address && <p className="text-xs text-gray-500 mt-0.5">{d.address}</p>}
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs text-gray-600">
                        {d.phone && (
                          <p className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-gray-400" /> {d.phone}
                          </p>
                        )}
                        {d.email && (
                          <p className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-gray-400" /> {d.email}
                          </p>
                        )}
                        {d.website && (
                          <p className="flex items-center gap-2">
                            <Globe className="w-3.5 h-3.5 text-gray-400" />
                            <a href={d.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{d.website}</a>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
