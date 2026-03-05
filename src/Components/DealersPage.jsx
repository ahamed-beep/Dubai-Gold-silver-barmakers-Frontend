import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../api/supabaseClient";
import { MapPin, Phone, Mail, Globe, Image as ImageIcon, ArrowLeft } from "lucide-react";
import PageLayout from "./PageLayout";

export default function DealersPage() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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
    const set = new Set(dealers.map((d) => d.city || "Other").filter(Boolean));
    return Array.from(set).sort();
  }, [dealers]);

  const filteredAndGrouped = useMemo(() => {
    let list = dealers;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (d) =>
          (d.name || "").toLowerCase().includes(q) ||
          (d.city || "").toLowerCase().includes(q) ||
          (d.address || "").toLowerCase().includes(q)
      );
    }
    if (cityFilter) {
      list = list.filter((d) => (d.city || "Other") === cityFilter);
    }
    const grouped = {};
    list.forEach((d) => {
      const city = d.city || "Other";
      if (!grouped[city]) grouped[city] = [];
      grouped[city].push(d);
    });
    return grouped;
  }, [dealers, search, cityFilter]);

  return (
    <PageLayout>
      <div className="py-8 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-yellow-300 hover:text-yellow-400 font-medium mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Verification
          </Link>

          <h1 className="text-2xl md:text-3xl font-bold text-white mb-6">Authorized Dealers</h1>

          <div className="mb-10 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-wrap gap-4 p-6 justify-center items-center">
              <img
                src="/Images/gold-bars.png"
                alt="Dubai Fine Gold bars"
                className="h-32 md:h-40 object-contain"
              />
              <img
                src="/Images/silver-bar-10-tola.png"
                alt="Dubai 10 Tola Fine Silver"
                className="h-32 md:h-40 object-contain"
              />
              <img
                src="/Images/silver-bars-1-tola.png"
                alt="Dubai 1 Tola Fine Silver"
                className="h-32 md:h-40 object-contain"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <input
              type="text"
              placeholder="Search by name, city, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
            />
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent bg-white min-w-[180px]"
            >
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
            </div>
          ) : Object.keys(filteredAndGrouped).length === 0 ? (
            <p className="text-center text-gray-300 py-16">No authorized dealers found</p>
          ) : (
            <div className="space-y-10">
              {Object.entries(filteredAndGrouped).map(([city, list]) => (
                <div key={city}>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {city}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                          <div>
                            <h3 className="font-semibold text-gray-900">{d.name}</h3>
                            {d.address && <p className="text-xs text-gray-500 mt-0.5">{d.address}</p>}
                          </div>
                        </div>
                        <div className="space-y-1.5 text-sm text-gray-600">
                          {d.phone && (
                            <p className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" /> {d.phone}
                            </p>
                          )}
                          {d.email && (
                            <p className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" /> {d.email}
                            </p>
                          )}
                          {d.website && (
                            <p className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-gray-400" />
                              <a
                                href={d.website.startsWith("http") ? d.website : `https://${d.website}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline"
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
        </div>
      </div>
    </PageLayout>
  );
}
