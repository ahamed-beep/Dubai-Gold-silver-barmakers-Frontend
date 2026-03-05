import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../api/supabaseClient";
import { LayoutDashboard, PlusCircle, List, Store, Users } from "lucide-react";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ metals: 0, owners: 0, dealers: 0 });

  useEffect(() => {
    const fetchCounts = async () => {
      const [metalsRes, ownersRes, dealersRes] = await Promise.all([
        supabase.from("metals_with_details").select("*", { count: "exact", head: true }),
        supabase.from("owners").select("*", { count: "exact", head: true }),
        supabase.from("authorized_dealers").select("*", { count: "exact", head: true }),
      ]);
      setCounts({
        metals: metalsRes.count ?? 0,
        owners: ownersRes.count ?? 0,
        dealers: dealersRes.count ?? 0,
      });
    };
    fetchCounts();
  }, []);

  const cards = [
    { label: "Total Metals", value: counts.metals, icon: LayoutDashboard },
    { label: "Total Owners", value: counts.owners, icon: Users },
    { label: "Total Dealers", value: counts.dealers, icon: Store },
  ];

  const links = [
    { to: "/admin/create", label: "Create Metal Entry", icon: PlusCircle },
    { to: "/admin/metals", label: "All Metals", icon: List },
    { to: "/admin/owners", label: "Owners", icon: Users },
    { to: "/admin/dealers", label: "Dealers", icon: Store },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
              <Icon className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-200 hover:bg-yellow-50 hover:border-yellow-200 transition-colors"
            >
              <Icon className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-800">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
