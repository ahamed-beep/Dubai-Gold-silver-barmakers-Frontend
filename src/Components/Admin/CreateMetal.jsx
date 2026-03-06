import { useState, useEffect, useRef } from "react";
import { supabase } from "../../api/supabaseClient";
import { toast } from "react-toastify";
import { CheckCircle, Printer, X } from "lucide-react";
import QRCode from "react-qr-code";
import PAKISTANI_CITIES from "../../constants/pakistaniCities";

const WEIGHT_TYPES = ["Tola", "Gram", "Kilo", "Ounce"];
const METAL_TYPES = ["GOLD", "SILVER", "PLATINUM", "COPPER", "OTHERS"];
const SERIAL_REGEX = /^[a-zA-Z0-9]+$/;

export default function CreateMetal() {
  const [serialNumber, setSerialNumber] = useState("");
  const [ownerExists, setOwnerExists] = useState(false);
  const [ownerId, setOwnerId] = useState(null);
  const [ownerData, setOwnerData] = useState({ full_name: "", phone: "" });
  const [metalData, setMetalData] = useState({
    origin: "",
    production_date: "",
    metal_type: "GOLD",
    weight_type: "Tola",
    weight: "",
    purity: "",
    username: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);
  const serialRef = useRef(null);
  const debounceRef = useRef(null);
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const loadLastEntry = async () => {
      const { data: lastMetal } = await supabase
        .from("metals_with_details")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (lastMetal) {
        setSerialNumber(lastMetal.serial_number || "");
        setOwnerExists(true);
        setOwnerId(lastMetal.owner_id);
        setOwnerData({
          full_name: lastMetal.owner_name || "",
          phone: "",
        });
        setMetalData({
          origin: lastMetal.origin || "",
          production_date: lastMetal.production_date || "",
          metal_type: lastMetal.metal_type || "GOLD",
          weight_type: lastMetal.weight_type || "Tola",
          weight: lastMetal.weight?.toString() || "",
          purity: lastMetal.purity?.toString() || "",
          username: lastMetal.username || "",
        });

        if (lastMetal.owner_id) {
          const { data: ownerRow } = await supabase
            .from("owners")
            .select("phone")
            .eq("id", lastMetal.owner_id)
            .single();
          if (ownerRow) {
            setOwnerData((prev) => ({ ...prev, phone: ownerRow.phone || "" }));
          }
        }
      }
    };

    loadLastEntry();
  }, []);

  const userHasTyped = useRef(false);

  useEffect(() => {
    if (!userHasTyped.current) return;

    if (!serialNumber.trim() || !SERIAL_REGEX.test(serialNumber)) {
      setOwnerExists(false);
      setOwnerId(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const trimmed = serialNumber.trim();

      const { data: owner } = await supabase
        .from("owners")
        .select("*")
        .eq("serial_number", trimmed)
        .single();

      if (owner) {
        setOwnerExists(true);
        setOwnerId(owner.id);
        setOwnerData({ full_name: owner.full_name, phone: owner.phone || "" });
      } else {
        setOwnerExists(false);
        setOwnerId(null);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [serialNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!serialNumber.trim()) {
      toast.error("Serial number is required");
      return;
    }
    if (!SERIAL_REGEX.test(serialNumber.trim())) {
      toast.error("Serial number must be alphanumeric only");
      return;
    }
    if (!ownerData.full_name.trim()) {
      toast.error("Owner name is required");
      return;
    }
    if (!metalData.origin?.trim()) {
      toast.error("Origin is required");
      return;
    }
    if (!metalData.production_date) {
      toast.error("Production date is required");
      return;
    }
    if (!metalData.weight || parseFloat(metalData.weight) <= 0) {
      toast.error("Weight must be greater than 0");
      return;
    }
    if (!metalData.purity || parseFloat(metalData.purity) <= 0) {
      toast.error("Purity must be greater than 0");
      return;
    }

    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let currentOwnerId = ownerId;

      if (!ownerExists) {
        const { data: newOwner, error: ownerErr } = await supabase
          .from("owners")
          .insert({
            serial_number: serialNumber.trim(),
            full_name: ownerData.full_name.trim(),
            phone: ownerData.phone.trim() || null,
            created_by: user?.id,
          })
          .select()
          .single();

        if (ownerErr) throw ownerErr;
        currentOwnerId = newOwner.id;
        setOwnerId(newOwner.id);
        setOwnerExists(true);
      } else {
        const { error: updateErr } = await supabase
          .from("owners")
          .update({
            full_name: ownerData.full_name.trim(),
            phone: ownerData.phone.trim() || null,
          })
          .eq("id", currentOwnerId);
        if (updateErr) throw updateErr;
      }

      const { data: newMetal, error: metalErr } = await supabase
        .from("metals")
        .insert({
          owner_id: currentOwnerId,
          origin: metalData.origin.trim() || null,
          production_date: metalData.production_date || null,
          metal_type: metalData.metal_type,
          weight_type: metalData.weight_type,
          weight: parseFloat(metalData.weight),
          purity: parseFloat(metalData.purity),
          username: metalData.username.trim() || null,
          created_by: user?.id,
        })
        .select()
        .single();

      if (metalErr) throw metalErr;

      setLastCreated({
        ...newMetal,
        serial_number: serialNumber.trim(),
        owner_name: ownerData.full_name,
      });

      setShowCertificate(true);
      toast.success("Metal record created successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to create record");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewEntry = () => {
    userHasTyped.current = true;
    setShowCertificate(false);
    setSerialNumber("");
    setOwnerExists(false);
    setOwnerId(null);
    setOwnerData({ full_name: "", phone: "" });
    setMetalData({
      origin: "",
      production_date: "",
      metal_type: "GOLD",
      weight_type: "Tola",
      weight: "",
      purity: "",
      username: "",
    });
    setLastCreated(null);
    serialRef.current?.focus();
  };

  const handlePrint = () => {
    if (!lastCreated) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) { toast.error("Popup blocked!"); return; }
    const qrEl = document.getElementById("cert-qr-svg");
    const svgData = qrEl ? new XMLSerializer().serializeToString(qrEl.querySelector("svg") || qrEl) : "";

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Certificate ${lastCreated.serial_number}</title>
      <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,sans-serif;background:#fff;padding:32px}
      .c{max-width:700px;margin:0 auto}.h{text-align:center;margin-bottom:24px}.t{font-size:2rem;font-weight:bold;color:#DB9500}
      .s{font-size:1rem;color:#666;margin-top:4px}.ct{text-align:center;font-size:1.5rem;font-weight:600;margin-bottom:24px}
      .r{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #e5e7eb;font-size:1rem}
      .r:last-child{border:none}.l{font-weight:600}.q{margin-top:24px}.f{margin-top:24px;text-align:center;font-size:.8rem;color:#888}
      @media print{@page{margin:.5in}}</style></head><body><div class="c">
      <div class="h"><div class="t">DUBAI Gold/Silver-BarMaker</div><div class="s">Made in Pakistan</div></div>
      <div class="ct">Certificate</div>
      <div class="r"><span class="l">Owner</span><span>${lastCreated.owner_name}</span></div>
      <div class="r"><span class="l">Serial Number</span><span>${lastCreated.serial_number}</span></div>
      <div class="r"><span class="l">Metal Type</span><span>${lastCreated.metal_type}</span></div>
      <div class="r"><span class="l">Weight</span><span>${lastCreated.weight} ${lastCreated.weight_type}</span></div>
      <div class="r"><span class="l">Purity</span><span>${lastCreated.purity}</span></div>
      <div class="r"><span class="l">Origin</span><span>${lastCreated.origin || "-"}</span></div>
      <div class="r"><span class="l">Date</span><span>${lastCreated.production_date || "-"}</span></div>
      <div class="q">${svgData}</div>
      <div class="f"><p>This product ${lastCreated.serial_number} and its certificate are not challengeable in any court of law.</p></div>
      </div><script>window.onload=function(){setTimeout(function(){window.print();window.onafterprint=function(){window.close()}},500)}</script></body></html>`);
    printWindow.document.close();
  };

  const inputClass = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent";
  const selectClass = "w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-400 focus:border-transparent";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Create Metal Entry</h1>
      </div>

      {showCertificate && lastCreated && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-gray-800">Certificate Preview</h3>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg" title="Print">
                  <Printer className="w-5 h-5 text-gray-600" />
                </button>
                <button onClick={() => setShowCertificate(false)} className="p-2 bg-red-100 hover:bg-red-200 rounded-lg" title="Close">
                  <X className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>

            <div className="p-8" id="cert-qr-svg">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <img src="/Images/newlogo.webp" className="w-16 h-16 object-contain" alt="Logo" onError={(e) => { e.target.style.display = "none"; }} />
                  <div className="text-2xl font-bold text-[#DB9500]">DUBAI Gold/Silver-BarMaker</div>
                </div>
                <p className="text-gray-500">Made in Pakistan</p>
              </div>

              <div className="text-center text-2xl font-semibold text-gray-800 mb-6">Certificate</div>

              <div className="space-y-0 text-base">
                {[
                  ["Owner", lastCreated.owner_name],
                  ["Serial Number", lastCreated.serial_number],
                  ["Metal Type", lastCreated.metal_type],
                  ["Weight", `${lastCreated.weight} ${lastCreated.weight_type}`],
                  ["Purity", lastCreated.purity],
                  ["Origin", lastCreated.origin || "-"],
                  ["Date", lastCreated.production_date || "-"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-3 border-b border-gray-100">
                    <span className="font-semibold text-gray-700">{label}</span>
                    <span className="text-gray-600">{value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <QRCode value={`${window.location.origin}/certificate/${lastCreated.id}`} size={100} />
              </div>

              <p className="mt-6 text-xs text-gray-400 text-center">
                This product {lastCreated.serial_number} and its certificate are not challengeable in any court of law.
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        <div className="p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Serial Number</h2>
          <div className="max-w-md">
            <input
              ref={serialRef}
              type="text"
              placeholder="Enter alphanumeric serial number"
              value={serialNumber}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || SERIAL_REGEX.test(val)) {
                  userHasTyped.current = true;
                  setSerialNumber(val);
                }
              }}
              className={inputClass}
            />
            {serialNumber && ownerExists && (
              <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium px-2 py-1 rounded bg-green-100 text-green-700">
                <CheckCircle className="w-3.5 h-3.5" /> Existing Owner — fields auto-populated
              </span>
            )}
            {serialNumber && !ownerExists && SERIAL_REGEX.test(serialNumber) && (
              <span className="inline-flex mt-2 text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-700">
                New Owner
              </span>
            )}
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Owner Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={ownerData.full_name}
                onChange={(e) => setOwnerData({ ...ownerData, full_name: e.target.value })}
                className={inputClass}
                placeholder="Owner full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                value={ownerData.phone}
                onChange={(e) => setOwnerData({ ...ownerData, phone: e.target.value })}
                className={inputClass}
                placeholder="Phone number"
              />
            </div>
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Metal Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Metal Type <span className="text-red-500">*</span></label>
              <select
                value={metalData.metal_type}
                onChange={(e) => setMetalData({ ...metalData, metal_type: e.target.value })}
                className={selectClass}
              >
                {METAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight Type <span className="text-red-500">*</span></label>
              <select
                value={metalData.weight_type}
                onChange={(e) => setMetalData({ ...metalData, weight_type: e.target.value })}
                className={selectClass}
              >
                {WEIGHT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight <span className="text-red-500">*</span></label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={metalData.weight}
                onChange={(e) => setMetalData({ ...metalData, weight: e.target.value })}
                className={inputClass}
                placeholder="Enter weight"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purity <span className="text-red-500">*</span></label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={metalData.purity}
                onChange={(e) => setMetalData({ ...metalData, purity: e.target.value })}
                className={inputClass}
                placeholder="Enter purity"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Origin (City) <span className="text-red-500">*</span></label>
              <select
                value={metalData.origin}
                onChange={(e) => setMetalData({ ...metalData, origin: e.target.value })}
                className={selectClass}
              >
                <option value="">Select city</option>
                {PAKISTANI_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Production Date <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={metalData.production_date}
                onChange={(e) => setMetalData({ ...metalData, production_date: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchaser / Username <span className="text-gray-400">(optional)</span></label>
              <input
                type="text"
                value={metalData.username}
                onChange={(e) => setMetalData({ ...metalData, username: e.target.value })}
                className={inputClass}
                placeholder="Optional"
              />
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-wrap gap-3 justify-end">
          {lastCreated && (
            <button
              type="button"
              onClick={handleNewEntry}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              New Entry
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
          >
            {submitting ? "Saving..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
