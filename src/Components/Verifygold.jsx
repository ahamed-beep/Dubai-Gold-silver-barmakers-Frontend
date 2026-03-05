"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../api/supabaseClient";

const SERIAL_REGEX = /^[a-zA-Z0-9]+$/;

const Verifygold = () => {
  const [serialNumber, setSerialNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSerialChange = (e) => {
    const val = e.target.value;
    if (val === "" || SERIAL_REGEX.test(val)) {
      setSerialNumber(val);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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

    try {
      const { data: ownerData, error: ownerErr } = await supabase
        .from("owners")
        .select("id")
        .eq("serial_number", trimmed)
        .single();

      if (ownerErr || !ownerData) {
        setError("Serial number not found");
        setLoading(false);
        return;
      }

      navigate(`/verify/${trimmed}`);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSubmit(e);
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
                className="bg-yellow-300 hover:bg-yellow-400 text-gray-600 text-sm px-5 py-2 rounded-md transition-colors duration-200"
              >
                {loading ? "Loading..." : "VIEW CERTIFICATE"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="absolute bottom-5 right-5 z-30">
        <div className="w-25 h-25 text-white flex items-center justify-center">
          <img src="/Images/stamp.webp" alt="" />
        </div>
      </div>

    </main>
  );
};

export default Verifygold;
