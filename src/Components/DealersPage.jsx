import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../api/supabaseClient";
import { MapPin, Phone, Mail, Globe, Image as ImageIcon, ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import Navbar from "./Navbar";
import AtombeatFooter from "./Footer";

const PRODUCT_IMAGES = [
  { src: "/Images/gold-bars.png", alt: "Dubai 10 Tola Fine Gold Bars" },
  { src: "/Images/silver-bar-10-tola.png", alt: "Dubai 10 Tola Fine Silver" },
  { src: "/Images/silver-bars-1-tola.png", alt: "Dubai 1 Tola Fine Silver" },
  { src: "/Images/product-box.png", alt: "Dubai Gold-Silver Bar Maker Box" },
  { src: "/Images/silver-10tola-hand.png", alt: "Dubai 10 Tola Silver Bar" },
  { src: "/Images/silver-collection.png", alt: "Dubai Silver Bar Collection" },
  { src: "/Images/silver-500g.png", alt: "Dubai 500g Fine Silver Bar" },
  { src: "/Images/silver-1tola-display.png", alt: "Dubai 1 Tola Silver Display" },
  { src: "/Images/silver-5tola-display.png", alt: "Dubai 5 Tola Silver Display" },
  { src: "/Images/silver-5tola-boxed.png", alt: "Dubai 5 Tola Silver Boxed" },
  { src: "/Images/silver-1tola-close.png", alt: "Dubai 1 Tola Silver Close-up" },
];

export default function DealersPage() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [enlargedImage, setEnlargedImage] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchDealers = async () => {
      try {
        const { data, error } = await supabase
          .from("authorized_dealers")
          .select("*")
          .eq("is_active", true)
          .order("city", { ascending: true });
        if (error) throw error;
        setDealers(data || []);
      } catch (err) {
        console.error(err);
        setFetchError("Failed to load dealers. Please try again later.");
      } finally {
        setLoading(false);
      }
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

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = 280;
    const target = el.scrollLeft + dir * step;
    el.scrollTo({ left: Math.max(0, Math.min(target, el.scrollWidth - el.clientWidth)), behavior: "smooth" });
  };

  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/Images/burj.webp')` }}
      />
      <div className="absolute inset-0 bg-transparent bg-opacity-40" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 py-8 px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-yellow-300 hover:text-yellow-400 font-medium mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Verification
            </Link>

            <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 text-center drop-shadow-lg">
              Authorized Dealers
            </h1>

            <div className="relative mb-10">
              <button
                onClick={() => scroll(-1)}
                disabled={!canScrollLeft}
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 flex items-center justify-center text-white rounded-full shadow-lg transition-colors ${canScrollLeft ? "bg-black/60 hover:bg-black/80 cursor-pointer" : "bg-black/30 cursor-not-allowed opacity-50"}`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto py-2 px-10 snap-x snap-mandatory"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {PRODUCT_IMAGES.map((img, i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 w-48 sm:w-56 md:w-60 snap-center"
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-48 sm:h-56 md:h-64 object-cover rounded-lg shadow-lg"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => scroll(1)}
                disabled={!canScrollRight}
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 flex items-center justify-center text-white rounded-full shadow-lg transition-colors ${canScrollRight ? "bg-black/60 hover:bg-black/80 cursor-pointer" : "bg-black/30 cursor-not-allowed opacity-50"}`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <input
                type="text"
                placeholder="Search by name, city, or address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent bg-white/90 backdrop-blur-sm"
              />
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent bg-white/90 backdrop-blur-sm min-w-[180px]"
              >
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {loading && (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
              </div>
            )}

            {fetchError && !loading && (
              <div className="text-center py-16">
                <p className="text-red-400 font-medium bg-black/40 backdrop-blur-sm inline-block px-6 py-3 rounded-lg">{fetchError}</p>
              </div>
            )}

            {!loading && !fetchError && Object.keys(filteredAndGrouped).length === 0 && (
              <p className="text-center text-yellow-200/80 py-16 text-lg bg-black/30 backdrop-blur-sm rounded-lg">No authorized dealers found</p>
            )}

            {!loading && !fetchError && Object.keys(filteredAndGrouped).length > 0 && (
              <div className="space-y-10">
                {Object.entries(filteredAndGrouped).map(([city, list]) => (
                  <div key={city}>
                    <h2 className="text-sm font-semibold text-yellow-300 uppercase tracking-wider mb-4 flex items-center gap-2 drop-shadow">
                      <MapPin className="w-4 h-4" />
                      {city}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {list.map((d) => (
                        <div
                          key={d.id}
                          className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow"
                        >
                          <div className="flex items-start gap-3 mb-3">
                            {d.image_url ? (
                              <button
                                type="button"
                                onClick={() => setEnlargedImage(d.image_url)}
                                className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-yellow-400"
                              >
                                <img
                                  src={d.image_url}
                                  alt={d.name}
                                  className="w-full h-full object-cover"
                                />
                              </button>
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
        </main>

        <AtombeatFooter />
      </div>

      {enlargedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setEnlargedImage(null)}
        >
          <button
            type="button"
            onClick={() => setEnlargedImage(null)}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={enlargedImage}
            alt="Enlarged view"
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
