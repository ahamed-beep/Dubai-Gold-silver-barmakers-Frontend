import Navbar from "./Navbar";
import AtombeatFooter from "./Footer";

export default function PageLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 relative">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('/Images/burj.webp')` }}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
        <div className="fixed bottom-5 right-5 z-30">
          <img src="/Images/stamp.webp" alt="" className="w-20 h-20 md:w-24 md:h-24 object-contain" />
        </div>
      </main>
      <AtombeatFooter />
    </div>
  );
}
