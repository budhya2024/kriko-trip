import Header from "./Header";
import Footer from "./Footer";

export default function PageLoading() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />
      <main className="flex-1 flex items-center justify-center py-24" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-[3px] border-slate-200 border-t-[#1877F2] animate-spin" />
          <span className="sr-only">Loading</span>
        </div>
      </main>
      <Footer />
    </div>
  );
}
