import Navbar from "@/components/layout/navbar";
import  UploadZone  from "@/components/sections/upload-zone";
import BackgroundOrbs from "@/components/ui/background-orbs";

export default function HomePage() {
  return (
    <>
      {/* Background */}
      <BackgroundOrbs />

      {/* Navbar */}
      <Navbar />

      {/* Main */}
      <main className="relative overflow-hidden px-6 pb-32 pt-40">

        {/* Glow */}
        <div className="absolute left-1/2 top-[-250px] h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />

        {/* Hero */}
        <section className="relative z-10 mx-auto mb-20 max-w-4xl text-center">

          {/* Badge */}
          <div className="mb-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-300 backdrop-blur">
            Analisis CV Otomatis Dengan AI
          </div>

          {/* Title */}
          <h1 className="mb-6 text-6xl font-bold leading-tight tracking-tight">

            Tingkatkan Peluang
            <br />

            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              CV Kamu
            </span>

          </h1>

          {/* Description */}
          <p className="mx-auto max-w-2xl text-lg text-zinc-400">
            Upload CV kamu dan dapatkan analisis ATS,
            pengecekan keyword, serta saran perbaikan
            menggunakan AI.
          </p>

        </section>

        {/* Upload */}
        <UploadZone />

      </main>
    </>
  );
}