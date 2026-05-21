"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function UploadZone() {
  const [resumeFile, setResumeFile] =
    useState<File | null>(null);

  const [
    jobDescription,
    setJobDescription,
  ] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [
    loadingText,
    setLoadingText,
  ] = useState("");

  const [atsScore, setAtsScore] =
    useState(0);

  const [
    matchScore,
    setMatchScore,
  ] = useState<number | null>(
    null
  );

  const [skills, setSkills] =
    useState<string[]>([]);

  const [
    recommendedJobs,
    setRecommendedJobs,
  ] = useState<string[]>([]);

  const [summary, setSummary] =
    useState("");

  const [
    strengths,
    setStrengths,
  ] = useState<string[]>([]);

  const [
    weaknesses,
    setWeaknesses,
  ] = useState<string[]>([]);

  const [
    suggestions,
    setSuggestions,
  ] = useState<string[]>([]);

  async function handleAnalyze() {
    if (!resumeFile) {
      toast.error(
        "Upload CV dulu"
      );
      return;
    }

    try {
      setLoading(true);

      setLoadingText(
        "Membaca CV..."
      );

      const formData =
        new FormData();

      formData.append(
        "resume",
        resumeFile
      );

      formData.append(
        "jobDescription",
        jobDescription
      );

      await new Promise(
        (resolve) =>
          setTimeout(
            resolve,
            600
          )
      );

      setLoadingText(
        "Menganalisis ATS..."
      );

      const response =
        await fetch(
          "/api/analyze",
          {
            method: "POST",
            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        toast.error(
          data.error ||
            "Gagal analisis AI"
        );
        return;
      }

      setLoadingText(
        "Menyiapkan hasil..."
      );

      await new Promise(
        (resolve) =>
          setTimeout(
            resolve,
            500
          )
      );

      setAtsScore(
        data.atsScore || 0
      );

      setMatchScore(
        data.matchScore ??
          null
      );

      setSkills(
        data.skills || []
      );

      setRecommendedJobs(
        data.recommendedJobs ||
          []
      );

      setSummary(
        data.summary || ""
      );

      setStrengths(
        data.strengths || []
      );

      setWeaknesses(
        data.weaknesses || []
      );

      setSuggestions(
        data.suggestions || []
      );

      toast.success(
        "Analisis selesai!"
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Gagal analisis AI"
      );
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  }

  return (
    <section className="relative z-10 mx-auto mt-20 w-full max-w-6xl px-6">
      <div className="rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-xl">

        <div className="text-center">
          <h1 className="text-5xl font-bold text-white">
            AI CV Analyzer
          </h1>

          <p className="mt-4 text-lg text-gray-400">
            Upload CV PDF untuk
            dianalisis AI
          </p>
        </div>

        <div className="mt-10 flex justify-center">
          <label className="cursor-pointer rounded-2xl bg-gradient-to-r from-purple-600 to-violet-500 px-8 py-4 font-bold text-white transition hover:scale-105">
            Upload CV PDF

            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file =
                  e.target
                    .files?.[0];

                if (!file)
                  return;

                setResumeFile(
                  file
                );

                toast.success(
                  "CV berhasil diupload"
                );
              }}
            />
          </label>
        </div>

        {resumeFile && (
          <p className="mt-4 text-center text-gray-300">
            {resumeFile.name}
          </p>
        )}

        {resumeFile && (
          <textarea
            value={
              jobDescription
            }
            onChange={(e) =>
              setJobDescription(
                e.target.value
              )
            }
            placeholder="(Opsional) Masukkan nama pekerjaan, kualifikasi pekerjaan atau job description"
            className="mt-8 h-40 w-full rounded-3xl border border-white/10 bg-black/30 p-5 text-white outline-none"
          />
        )}

        {resumeFile && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={
                handleAnalyze
              }
              disabled={
                loading
              }
              className="flex h-[60px] min-w-[280px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-purple-600 to-violet-500 px-8 py-4 font-bold text-white transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />

                  <span>
                    {
                      loadingText
                    }
                  </span>
                </>
              ) : (
                "Analisis CV"
              )}
            </button>
          </div>
        )}
      </div>

      {summary && (
        <div className="mt-10 space-y-6">

          <div className="rounded-[30px] border border-purple-500/30 bg-[#1B1325] p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-4xl font-bold text-white">
                ATS Score
              </h2>

              <span className="text-6xl font-bold text-purple-400">
                {atsScore}
              </span>
            </div>

            <div className="mt-7 h-5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-700"
                style={{
                  width: `${atsScore}%`,
                }}
              />
            </div>
          </div>

          {jobDescription &&
            matchScore !==
              null && (
              <div className="rounded-[30px] border border-green-500/30 bg-[#0D2418] p-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-4xl font-bold text-white">
                    Job Match
                  </h2>

                  <span className="text-6xl font-bold text-green-400">
                    {
                      matchScore
                    }
                    %
                  </span>
                </div>

                <div className="mt-7 h-5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-700"
                    style={{
                      width: `${matchScore}%`,
                    }}
                  />
                </div>
              </div>
            )}

          {skills.length >
            0 && (
            <div className="rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-6">
              <h2 className="mb-4 text-2xl font-bold text-white">
                Skills
                Terdeteksi
              </h2>

              <div className="flex flex-wrap gap-3">
                {skills.map(
                  (
                    skill,
                    index
                  ) => (
                    <div
                      key={
                        index
                      }
                      className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-cyan-300"
                    >
                      {skill}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {!jobDescription &&
            recommendedJobs.length >
              0 && (
              <div className="rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-6">
                <h2 className="mb-4 text-2xl font-bold text-white">
                  Rekomendasi
                  Pekerjaan
                </h2>

                <div className="flex flex-wrap gap-3">
                  {recommendedJobs.map(
                    (
                      job,
                      index
                    ) => (
                      <div
                        key={
                          index
                        }
                        className="rounded-full border border-yellow-400/30 bg-yellow-500/10 px-4 py-2 text-yellow-300"
                      >
                        {job}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="mb-4 text-2xl font-bold text-white">
              Ringkasan
            </h2>

            <p className="text-gray-300">
              {summary}
            </p>
          </div>

          <div className="rounded-3xl border border-green-500/20 bg-green-500/10 p-6">
            <h2 className="mb-4 text-2xl font-bold text-green-400">
              Kelebihan
            </h2>

            <ul className="space-y-3">
              {strengths.map(
                (
                  item,
                  index
                ) => (
                  <li
                    key={
                      index
                    }
                    className="text-gray-200"
                  >
                    • {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6">
            <h2 className="mb-4 text-2xl font-bold text-red-400">
              Kekurangan
            </h2>

            <ul className="space-y-3">
              {weaknesses.map(
                (
                  item,
                  index
                ) => (
                  <li
                    key={
                      index
                    }
                    className="text-gray-200"
                  >
                    • {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="rounded-3xl border border-blue-500/20 bg-blue-500/10 p-6">
            <h2 className="mb-4 text-2xl font-bold text-blue-400">
              Saran
              Perbaikan
            </h2>

            <ul className="space-y-3">
              {suggestions.map(
                (
                  item,
                  index
                ) => (
                  <li
                    key={
                      index
                    }
                    className="text-gray-200"
                  >
                    • {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}