"use client";

import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import { supabase } from "../api/supabaseClient";
import AuthorizedDealers from "./AuthorizedDealers";

const SERIAL_REGEX = /^[a-zA-Z0-9]+$/;

const Verifygold = () => {
  const [serialNumber, setSerialNumber] = useState("");
  const [owner, setOwner] = useState(null);
  const [metals, setMetals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDealers, setShowDealers] = useState(false);
  const navigate = useNavigate();

  const handleSerialChange = (e) => {
    const val = e.target.value;
    if (val === "" || SERIAL_REGEX.test(val)) {
      setSerialNumber(val);
      setError("");
    }
  };

  const fetchBySerial = async () => {
    const trimmed = serialNumber.trim();
    if (!trimmed) {
      setError("Please enter a serial number");
      return;
    }
    if (!SERIAL_REGEX.test(trimmed)) {
      setError("Serial number must contain only letters and numbers");
      return;
    }

    setLoading(true);
    setError("");
    setOwner(null);
    setMetals([]);

    try {
      const { data: ownerData, error: ownerErr } = await supabase
        .from("owners")
        .select("*")
        .eq("serial_number", trimmed)
        .single();

      if (ownerErr || !ownerData) {
        setError("Serial number not found");
        setLoading(false);
        return;
      }

      setOwner(ownerData);

      const { data: metalsData } = await supabase
        .from("metals_with_details")
        .select("*")
        .eq("serial_number", trimmed);

      setMetals(metalsData || []);
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchBySerial();
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSubmit(e);
  };

  const openCertificate = (metalId) => {
    navigate(`/certificate/${metalId}`);
  };

  return (
    <main className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/Images/burj.webp')` }}
      />
      <div className="absolute inset-0 bg-transparent bg-opacity-40" />

      <div className="relative z-10 p-8 flex items-center justify-center min-h-screen">
        <div className="max-w-2xl w-full flex flex-col items-center">
          <h1 className="md:text-6xl text-4xl font-bold text-white mb-8 md:mb-12 text-center">
            Verification
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-sm bg-transparent bg-opacity-90 p-6 rounded-lg shadow-lg backdrop-blur-sm">
            <div className="space-y-2 flex flex-col items-center">
              <label htmlFor="item-serial" className="text-sm font-medium text-black text-center">
                Item serial number
              </label>
              <input
                id="item-serial"
                type="text"
                value={serialNumber}
                onChange={handleSerialChange}
                onKeyDown={handleKeyPress}
                placeholder="Enter serial number (letters and numbers only)"
                className="w-full max-w-sm border-gray-300 h-9 px-3 border border-input rounded-md focus:outline-none focus:ring-0 focus:ring-ring focus:border-yellow-300"
              />
              {error && <div className="text-red-500 text-sm text-center">{error}</div>}
            </div>

            <div className="pt-4 flex justify-center">
              <button
                type="submit"
                onClick={handleSubmit}
                className="bg-yellow-300 hover:bg-yellow-400 text-gray-600 text-sm px-5 py-2 rounded-md transition-colors duration-200"
              >
                {loading ? "Loading..." : "VIEW CERTIFICATE"}
              </button>
            </div>
          </form>

          {owner && metals.length > 0 && (
            <div className="mt-12 w-full max-w-2xl space-y-4">
              <p className="text-white text-center font-medium">
                Owner: {owner.full_name} | Serial: {owner.serial_number} | City: {owner.city || "-"}
              </p>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowDealers(true)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm px-5 py-2 rounded-md transition-colors duration-200"
                >
                  Authorized Dealers
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {metals.map((m) => (
                  <CertificateCard key={m.id} metal={m} onView={() => openCertificate(m.id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showDealers && <AuthorizedDealers onClose={() => setShowDealers(false)} />}

      <div className="absolute bottom-5 right-5 z-30">
        <div className="w-25 h-25 text-white flex items-center justify-center">
          <img src="/Images/stamp.webp" alt="" />
        </div>
      </div>
    </main>
  );
};

function CertificateCard({ metal, onView }) {
  const certUrl = typeof window !== "undefined" ? `${window.location.origin}/certificate/${metal.id}` : "";

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
      <div className="space-y-2 text-sm mb-4">
        <p><span className="font-semibold text-gray-800">Owner:</span> {metal.owner_name}</p>
        <p><span className="font-semibold text-gray-800">Serial:</span> {metal.serial_number}</p>
        <p><span className="font-semibold text-gray-800">City:</span> {metal.owner_city || "-"}</p>
        <p><span className="font-semibold text-gray-800">Metal:</span> {metal.metal_type}</p>
        <p><span className="font-semibold text-gray-800">Weight:</span> {metal.weight} {metal.weight_type}</p>
        <p><span className="font-semibold text-gray-800">Purity:</span> {metal.purity}</p>
        <p><span className="font-semibold text-gray-800">Origin:</span> {metal.origin || "-"}</p>
        <p><span className="font-semibold text-gray-800">Production Date:</span> {metal.production_date || "-"}</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex-shrink-0">
          <QRCode value={certUrl} size={80} level="M" />
        </div>
        <button
          onClick={onView}
          className="bg-yellow-300 hover:bg-yellow-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
        >
          View Full Certificate
        </button>
      </div>
    </div>
  );
}

export default Verifygold;
