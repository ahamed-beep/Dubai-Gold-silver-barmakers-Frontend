import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { supabase } from "../api/supabaseClient";
import { Key } from "lucide-react";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const initSession = async () => {
      const code = searchParams.get("code");
      const hashParams = new URLSearchParams(window.location.hash?.replace("#", "") || "");

      if (code) {
        try {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          setSessionReady(!!data.session);
        } catch (e) {
          console.error(e);
          setSessionError("Invalid or expired reset link. Please request a new one.");
        }
        return;
      }

      if (hashParams.get("type") === "recovery" || hashParams.get("access_token")) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setSessionReady(true);
        } else {
          const timer = setTimeout(() => {
            const { data: { session: s } } = supabase.auth.getSession();
            setSessionReady(!!s);
            if (!s) setSessionError("Could not verify reset link. Please try again.");
          }, 1500);
          return () => clearTimeout(timer);
        }
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setSessionReady(true);
      } else {
        setSessionError("No reset link detected. Please use the link from your email.");
      }
    };

    initSession();
  }, [searchParams]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Session expired. Please use the link from your email again.");
        setLoading(false);
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Password updated successfully!");
      navigate("/admin");
    } catch (e) {
      toast.error(e.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (sessionError && !sessionReady) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center space-y-6">
          <h1 className="text-2xl font-semibold text-gray-900">Reset link invalid</h1>
          <p className="text-gray-600">{sessionError}</p>
          <button
            onClick={() => navigate("/admin")}
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  if (!sessionReady && !sessionError) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Verifying your reset link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-light text-black mb-2">Reset Password</h1>
          <p className="text-gray-500">Enter your new password below</p>
        </div>

        <form onSubmit={handleReset} className="space-y-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Key className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-black text-white placeholder-gray-300 border-0 rounded-lg text-lg focus:ring-2 focus:ring-gray-400 focus:outline-none"
              required
              minLength={6}
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Key className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-black text-white placeholder-gray-300 border-0 rounded-lg text-lg focus:ring-2 focus:ring-gray-400 focus:outline-none"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white font-medium rounded-lg text-lg transition-colors"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
