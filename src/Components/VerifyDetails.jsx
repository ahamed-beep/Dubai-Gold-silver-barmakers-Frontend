import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import QRCode from "react-qr-code";
import { supabase } from "../api/supabaseClient";
import Navbar from "./Navbar";
import AtombeatFooter from "./Footer";

const WEIGHT_TYPES = ["Tola", "Gram", "Kilo", "Ounce"];
const METAL_TYPES = ["GOLD", "SILVER", "PLATINUM", "COPPER", "OTHERS"];

export default function VerifyDetails() {
  const { serialNumber } = useParams();
  const navigate = useNavigate();

  const [owner, setOwner] = useState(null);
  const [metals, setMetals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [metalType, setMetalType] = useState("");
  const [weightType, setWeightType] = useState("");
  const [weight, setWeight] = useState("");

  const [verifyError, setVerifyError] = useState("");
  const [matchedMetal, setMatchedMetal] = useState(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!serialNumber) {
        setError("No serial number provided");
        setLoading(false);
        return;
      }

      try {
        const { data: ownerData, error: ownerErr } = await supabase
          .from("owners")
          .select("*")
          .eq("serial_number", serialNumber.trim())
          .single();

        if (ownerErr || !ownerData) {
          setError("Serial number not found");
          setLoading(false);
          return;
        }

        setOwner(ownerData);

        const { data: metalsData, error: metalsErr } = await supabase
          .from("metals_with_details")
          .select("*")
          .eq("serial_number", serialNumber.trim());

        if (metalsErr) {
          setError("Failed to load metal details");
          setLoading(false);
          return;
        }

        setMetals(metalsData || []);
      } catch (err) {
        console.error(err);
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [serialNumber]);

  const handleVerify = (e) => {
    e.preventDefault();
    setVerifyError("");
    setMatchedMetal(null);
    setVerified(false);

    if (!metalType) {
      setVerifyError("Please select a metal type");
      return;
    }
    if (!weight || parseFloat(weight) <= 0) {
      setVerifyError("Please enter a valid weight");
      return;
    }
    if (!weightType) {
      setVerifyError("Please select a weight type");
      return;
    }

    const match = metals.find(
      (m) =>
        m.metal_type === metalType &&
        m.weight_type === weightType &&
        parseFloat(m.weight) === parseFloat(weight)
    );

    setVerified(true);

    if (match) {
      setMatchedMetal(match);
    } else {
      setVerifyError("Details do not match any certificate for this serial number. Please check your entries and try again.");
    }
  };

  const certUrl = matchedMetal
    ? `${window.location.origin}/certificate/${matchedMetal.id}`
    : "";

  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/Images/burj.webp')` }}
      />
      <div className="absolute inset-0 bg-transparent bg-opacity-40" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="max-w-2xl w-full flex flex-col items-center">
            <h1 className="md:text-6xl text-4xl font-bold text-white mb-8 md:mb-12 text-center">
              Verification
            </h1>

            {loading && (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
              </div>
            )}

            {error && !loading && (
              <div className="w-full max-w-sm bg-transparent bg-opacity-90 p-6 rounded-lg shadow-lg backdrop-blur-sm text-center">
                <p className="text-red-400 font-medium mb-4">{error}</p>
                <Link
                  to="/"
                  className="text-yellow-300 hover:text-yellow-400 font-medium underline"
                >
                  Go back to search
                </Link>
              </div>
            )}

            {!loading && !error && owner && (
              <>
                <div className="w-full max-w-lg mb-6">
                  <div className="bg-black/50 backdrop-blur-sm rounded-lg px-6 py-3 text-center">
                    <p className="text-yellow-300 font-medium">
                      Owner: {owner.full_name} | Serial: {owner.serial_number} | City: {owner.city || "-"}
                    </p>
                  </div>
                </div>

                {!matchedMetal && (
                  <form
                    onSubmit={handleVerify}
                    className="space-y-5 w-full max-w-sm bg-transparent bg-opacity-90 p-6 rounded-lg shadow-lg backdrop-blur-sm"
                  >
                    <p className="text-sm text-yellow-300 text-center font-medium">
                      Enter the details of your metal to verify
                    </p>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-black text-center block">
                        Metal Type
                      </label>
                      <select
                        value={metalType}
                        onChange={(e) => { setMetalType(e.target.value); setVerifyError(""); setVerified(false); }}
                        className="w-full h-9 px-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:border-yellow-300"
                      >
                        <option value="">Select metal type</option>
                        {METAL_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-black text-center block">
                        Weight
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={weight}
                        onChange={(e) => { setWeight(e.target.value); setVerifyError(""); setVerified(false); }}
                        placeholder="Enter weight"
                        className="w-full h-9 px-3 border border-gray-300 rounded-md focus:outline-none focus:border-yellow-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-black text-center block">
                        Weight Type
                      </label>
                      <select
                        value={weightType}
                        onChange={(e) => { setWeightType(e.target.value); setVerifyError(""); setVerified(false); }}
                        className="w-full h-9 px-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:border-yellow-300"
                      >
                        <option value="">Select weight type</option>
                        {WEIGHT_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    {verifyError && (
                      <div className="text-red-400 text-sm text-center bg-red-900/30 rounded-md px-3 py-2">
                        {verifyError}
                      </div>
                    )}

                    <div className="pt-2 flex justify-center">
                      <button
                        type="submit"
                        className="bg-yellow-300 hover:bg-yellow-400 text-gray-600 text-sm px-5 py-2 rounded-md transition-colors duration-200"
                      >
                        VERIFY
                      </button>
                    </div>
                  </form>
                )}

                {matchedMetal && (
                  <div className="w-full max-w-2xl mt-4">
                    <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-6 md:p-8">
                      <div className="text-center mb-6">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <img
                            src="/Images/newlogo.webp"
                            className="w-16 h-16 object-contain"
                            alt="Logo"
                            onError={(e) => { e.target.style.display = "none"; }}
                          />
                          <div>
                            <div className="text-xl md:text-2xl font-bold text-[#DB9500]">
                              DUBAI Gold/Silver-BarMaker
                            </div>
                          </div>
                        </div>
                        <p className="text-gray-500 text-sm">Made in Pakistan</p>
                      </div>

                      <div className="text-center text-2xl font-semibold text-gray-800 mb-6">
                        Certificate
                      </div>

                      <div className="space-y-0 mb-6 text-base">
                        {[
                          ["Owner", matchedMetal.owner_name],
                          ["Serial Number", matchedMetal.serial_number],
                          ["Metal Type", matchedMetal.metal_type],
                          ["Weight", `${matchedMetal.weight} ${matchedMetal.weight_type}`],
                          ["Purity", matchedMetal.purity],
                          ["Origin", matchedMetal.origin || "-"],
                          ["Production Date", matchedMetal.production_date || "-"],
                        ].map(([label, value], i, arr) => (
                          <div
                            key={label}
                            className={`flex justify-between py-3 ${i < arr.length - 1 ? "border-b border-gray-200" : ""}`}
                          >
                            <span className="font-semibold text-gray-700">{label}</span>
                            <span className="text-gray-600">{value}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <QRCode value={certUrl} size={100} level="M" />
                        <button
                          onClick={() => navigate(`/certificate/${matchedMetal.id}`)}
                          className="bg-yellow-300 hover:bg-yellow-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                        >
                          View Full Certificate
                        </button>
                      </div>

                      <p className="mt-6 text-xs text-gray-400 text-center">
                        This product {matchedMetal.serial_number} and its certificate are not challengeable in any court of law.
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-4 mt-6">
                      <button
                        onClick={() => {
                          setMatchedMetal(null);
                          setVerified(false);
                          setVerifyError("");
                          setMetalType("");
                          setWeight("");
                          setWeightType("");
                        }}
                        className="bg-white/80 hover:bg-white text-gray-700 font-medium text-sm px-5 py-2 rounded-md transition-colors duration-200"
                      >
                        Verify Another Metal
                      </button>
                      <button
                        onClick={() => navigate("/dealers")}
                        className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium text-sm px-5 py-2 rounded-md transition-colors duration-200 shadow-md"
                      >
                        Authorized Dealers
                      </button>
                    </div>
                  </div>
                )}

                {!matchedMetal && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={() => navigate("/dealers")}
                      className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium text-sm px-5 py-2 rounded-md transition-colors duration-200 shadow-md"
                    >
                      Authorized Dealers
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        <AtombeatFooter />
      </div>

      <div className="absolute bottom-5 right-5 z-30">
        <div className="w-25 h-25 text-white flex items-center justify-center">
          <img src="/Images/stamp.webp" alt="" />
        </div>
      </div>
    </div>
  );
}
