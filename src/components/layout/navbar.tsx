export default function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-black/30 backdrop-blur-xl">

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <div className="text-sm font-semibold tracking-[0.2em] text-white">
          AI CV ANALYZER
        </div>

        {/* Status */}
        <div className="text-sm text-zinc-500">
          AI Powered
        </div>

      </div>

    </header>
  );
}