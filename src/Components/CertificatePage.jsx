import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import QRCode from "react-qr-code";
import { supabase } from "../api/supabaseClient";
import Navbar from "./Navbar";
import AtombeatFooter from "./Footer";

export default function CertificatePage() {
  const { metalId } = useParams();
  const [metal, setMetal] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const certificateRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data: metalData, error: err } = await supabase
        .from("metals_with_details")
        .select("*")
        .eq("id", metalId)
        .single();

      if (err || !metalData) {
        setError("Certificate not found");
        setLoading(false);
        return;
      }

      setMetal(metalData);
      setSelectedId(metalData.id);

      const { data: siblingsData } = await supabase
        .from("metals_with_details")
        .select("*")
        .eq("owner_id", metalData.owner_id);

      setSiblings(siblingsData || []);
      setLoading(false);
    };
    fetchData();
  }, [metalId]);

  const displayMetal = siblings.find((m) => m.id === Number(selectedId)) || metal;

  const handleDownload = async () => {
    if (!displayMetal || !certificateRef.current) return;
    try {
      const logoBase64 = await imgToBase64("/Images/newlogo.webp");
      const qrSvg = certificateRef.current.querySelector("svg");
      const svgData = qrSvg ? new XMLSerializer().serializeToString(qrSvg) : "";
      const certHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:-apple-system,sans-serif;background:#fff;color:#1f2937;padding:24px}
        .c{max-width:672px;margin:0 auto}
        .h{text-align:center;margin-bottom:24px}
        .logo{width:64px;height:64px;object-fit:contain;margin:0 auto 8px}
        .t{font-size:1.8rem;font-weight:bold;color:#DB9500}
        .sub{font-size:.9rem;color:#888;margin-top:4px}
        .ct{text-align:center;margin-bottom:24px;font-size:1.5rem;font-weight:600}
        .r{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #e5e7eb;font-size:1rem}
        .r:last-child{border:none}
        .l{font-weight:600}
        .q{margin-top:20px}
        .f{margin-top:24px;text-align:center;font-size:.75rem;color:#888}
      </style></head><body><div class="c">
        <div class="h"><img src="${logoBase64}" class="logo" alt=""/><div class="t">DUBAI Gold/Silver-BarMaker</div><div class="sub">Made in Pakistan</div></div>
        <div class="ct">Certificate</div>
        <div class="r"><span class="l">Owner</span><span>${displayMetal.owner_name}</span></div>
        <div class="r"><span class="l">Serial Number</span><span>${displayMetal.serial_number}</span></div>
        <div class="r"><span class="l">Metal Type</span><span>${displayMetal.metal_type}</span></div>
        <div class="r"><span class="l">Weight</span><span>${displayMetal.weight} ${displayMetal.weight_type}</span></div>
        <div class="r"><span class="l">Purity</span><span>${displayMetal.purity}</span></div>
        <div class="r"><span class="l">Origin</span><span>${displayMetal.origin || "-"}</span></div>
        <div class="r"><span class="l">Date</span><span>${displayMetal.production_date || "-"}</span></div>
        <div class="q">${svgData}</div>
        <div class="f"><p>This product ${displayMetal.serial_number} and its certificate are not challengeable in any court of law.</p></div>
      </div></body></html>`;

      const iframe = document.createElement("iframe");
      iframe.style.cssText = "position:absolute;left:-9999px;top:0;width:672px;height:900px;border:none;";
      document.body.appendChild(iframe);
      iframe.srcdoc = certHtml;

      await new Promise((resolve, reject) => {
        iframe.onload = () => setTimeout(resolve, 300);
        iframe.onerror = reject;
      });

      const [html2canvas, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const target = iframe.contentDocument?.body;
      if (!target) throw new Error("Iframe body not found");
      const canvas = await html2canvas.default(target, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
      });
      document.body.removeChild(iframe);

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = canvas.width;
      const imgH = canvas.height;
      const pxToMm = 25.4 / 96;
      const imgWmm = imgW * pxToMm;
      const imgHmm = imgH * pxToMm;
      const scale = Math.min(pageW / imgWmm, pageH / imgHmm, 1);
      const w = imgWmm * scale;
      const h = imgHmm * scale;
      pdf.addImage(imgData, "PNG", 0, 0, w, h);
      pdf.save(`certificate-${displayMetal.serial_number || displayMetal.id}.pdf`);
    } catch (err) {
      console.error(err);
    }
  };

  const PageWrapper = ({ children }) => (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/Images/burj.webp')` }}
      />
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <AtombeatFooter />
      </div>
      <div className="absolute bottom-5 right-5 z-30">
        <img src="/Images/stamp.webp" alt="" className="w-25 h-25" />
      </div>
    </div>
  );

  if (loading) {
    return (
      <PageWrapper>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
        </div>
      </PageWrapper>
    );
  }

  if (error || !metal) {
    return (
      <PageWrapper>
        <div className="flex-1 flex flex-col items-center justify-center">
          <p className="text-white text-lg mb-4">{error || "Certificate not found"}</p>
          <a href="/" className="text-[#E4B02D] hover:text-yellow-400 font-medium">Go to homepage</a>
        </div>
      </PageWrapper>
    );
  }

  const certUrl = displayMetal ? `${window.location.origin}/certificate/${displayMetal.id}` : "";

  return (
    <PageWrapper>
    <div className="flex-1 py-8 px-4">
      {siblings.length > 1 && (
        <div className="border-b border-gray-200 bg-white/90 backdrop-blur-sm px-4 py-4 mb-4 rounded-lg mx-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Select certificate:</p>
          <div className="flex flex-wrap gap-2">
            {siblings.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedId === m.id
                    ? "bg-yellow-500 text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {m.metal_type} {m.weight} {m.weight_type}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 text-right max-w-2xl mx-auto">
        <button
          onClick={handleDownload}
          className="bg-[#F0B100] hover:bg-yellow-500 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          Download Certificate
        </button>
      </div>

      <div className="flex items-center justify-center px-4 pb-12">
        <div ref={certificateRef} className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <img
                src="/Images/newlogo.webp"
                className="w-20 h-20 object-contain mr-4"
                alt="Logo"
                onError={(e) => { e.target.style.display = "none"; }}
              />
              <div>
                <div className="ml-80 md:ml-120 h-3 w-3 md:w-4 md:h-4">
                  <img src="/Images/reg.webp" alt="" />
                </div>
                <div className="text-2xl md:text-4xl font-bold text-[#DB9500]">DUBAI Gold/Silver-BarMaker</div>
              </div>
            </div>
            <div className="text-sm md:text-lg text-gray-600">Made in Pakistan</div>
          </div>

          <div className="text-center mb-8 text-3xl font-semibold text-gray-800">Certificate</div>

          <div className="space-y-0 mb-8 text-lg">
            {displayMetal && [
              ["Owner", displayMetal.owner_name],
              ["Serial Number", displayMetal.serial_number],
              ["Metal Type", displayMetal.metal_type],
              ["Weight", `${displayMetal.weight} ${displayMetal.weight_type}`],
              ["Purity", displayMetal.purity],
              ["Origin", displayMetal.origin || "-"],
              ["Production Date", displayMetal.production_date || "-"],
            ].map(([label, value], i, arr) => (
              <div key={label} className={`flex justify-between py-4 ${i < arr.length - 1 ? "border-b border-gray-200" : ""}`}>
                <span className="font-semibold text-gray-800">{label}</span>
                <span className="text-gray-700">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex items-end justify-start mb-6">
            <QRCode value={certUrl} size={120} />
          </div>

          <div className="mt-8 text-sm text-gray-500 text-center">
            <p>This product {displayMetal?.serial_number} and its certificate are not challengeable in any court of law.</p>
          </div>
        </div>
      </div>
    </div>
    </PageWrapper>
  );
}

function imgToBase64(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d").drawImage(img, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
}
