import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../api/supabaseClient";
import { MapPin, Phone, Mail, Globe, Image as ImageIcon, Search } from "lucide-react";
import Navbar from "./Navbar";
import AtombeatFooter from "./Footer";

export default function DealersPage() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("");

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
  }, []);

  const cities = useMemo(() => {
    const set = new Set();
    (dealers || []).forEach((d) => d.city && set.add(d.city));
    return Array.from(set).sort();
  }, [dealers]);

  const filtered = useMemo(() => {
    let list = dealers;
    if (cityFilter) {
      list = list.filter((d) => (d.city || "").toLowerCase() === cityFilter.toLowerCase());
    }
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      list = list.filter(
        (d) =>
          (d.name || "").toLowerCase().includes(term) ||
          (d.address || "").toLowerCase().includes(term) ||
          (d.city || "").toLowerCase().includes(term) ||
          (d.phone || "").includes(term) ||
          (d.email || "").toLowerCase().includes(term) ||
          (d.website || "").toLowerCase().includes(term)
      );
    }
    return list;
  }, [dealers, cityFilter, searchTerm]);

  const grouped = useMemo(() => {
    const acc = {};
    filtered.forEach((d) => {
      const city = d.city || "Other";
      if (!acc[city]) acc[city] = [];
      acc[city].push(d);
    });
    return acc;
  }, [filtered]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Authorized Dealers</h1>
            <p className="text-gray-600">Find our trusted dealers near you</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, address, city, phone, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                />
              </div>
              <div>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <p className="text-gray-500 text-lg">No dealers found</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your search or city filter</p>
              <Link to="/" className="inline-block mt-6 text-yellow-600 hover:text-yellow-700 font-medium">
                ← Back to home
              </Link>
            </div>
          ) : (
            <div className="space-y-10">
              {Object.entries(grouped).map(([city, list]) => (
                <div key={city}>
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-yellow-600" />
                    {city}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {list.map((d) => (
                      <div
                        key={d.id}
                        className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          {d.image_url ? (
                            <img
                              src={d.image_url}
                              alt={d.name}
                              className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <ImageIcon className="w-6 h-6 text-gray-300" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900">{d.name}</h3>
                            {d.address && (
                              <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{d.address}</p>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1.5 text-sm text-gray-600">
                          {d.phone && (
                            <p className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" /> {d.phone}
                            </p>
                          )}
                          {d.email && (
                            <p className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" /> {d.email}
                            </p>
                          )}
                          {d.website && (
                            <p className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              <a
                                href={d.website.startsWith("http") ? d.website : `https://${d.website}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline truncate"
                              >
                                {d.website}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-yellow-600 hover:text-yellow-700 font-medium"
            >
              ← Back to verification
            </Link>
          </div>
        </div>
      </main>
      <AtombeatFooter />
    </div>
  );
}
