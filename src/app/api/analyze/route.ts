import { NextResponse } from "next/server";
import OpenAI from "openai";
import { parsePDF } from "@/lib/parse-pdf";
import { ratelimit } from "@/lib/rate-limit";
import SHA256 from "crypto-js/sha256";
import cache from "@/lib/cache";

const openai = new OpenAI({
  apiKey:
    process.env
      .OPENROUTER_API_KEY,

  baseURL:
    "https://openrouter.ai/api/v1",
});

export async function POST(
  req: Request
) {
  try {
    // RATE LIMIT

    const ip =
      req.headers.get(
        "x-forwarded-for"
      ) ?? "anonymous";

    const {
      success,
    } =
      await ratelimit.limit(
        ip
      );

    if (!success) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak request. Coba lagi sebentar.",
        },
        {
          status: 429,
        }
      );
    }

    // FORM DATA

    const formData =
      await req.formData();

    const file =
      formData.get(
        "resume"
      ) as File;

      console.log("FILE:", {
        name: file?.name,
        type: file?.type,
        size: file?.size,
      });

    const jobDescription =
      (
        formData.get(
          "jobDescription"
        ) as string
      ) || "";

    // VALIDASI FILE

    if (!file) {
      return NextResponse.json(
        {
          error:
            "CV wajib diupload",
        },
        {
          status: 400,
        }
      );
    }

    if (
      file.type !==
      "application/pdf"
    ) {
      return NextResponse.json(
        {
          error:
            "Hanya file PDF yang didukung",
        },
        {
          status: 400,
        }
      );
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      return NextResponse.json(
        {
          error:
            "Ukuran file maksimal 5MB",
        },
        {
          status: 400,
        }
      );
    }

    // PARSE PDF

    let resumeText =
      await parsePDF(file);

    console.log(
      "PDF SUCCESS"
    );

    console.log(
      "RAW PDF TEXT:",
      resumeText
    );

    const resumeHash =
    SHA256(
      resumeText +
      jobDescription
    ).toString();

    resumeText =
      resumeText
        .replace(/\s+/g, " ")
        .replace(
          /[^\x20-\x7E\n]/g,
          ""
        )
        .trim()
        .slice(0, 5000);

    if (
      !resumeText ||
      resumeText
        .replace(/\s/g, "")
        .length < 50
    ) {
      return NextResponse.json(
        {
          error:
            "Isi CV gagal dibaca",
        },
        {
          status: 400,
        }
      );
    }

    if (
      cache.has(
        resumeHash
      )
    ) {

      console.log(
        "CACHE HIT"
      );

      return NextResponse.json(
        cache.get(
          resumeHash
        )
      );
    }
    
    // PROMPT

    const prompt = `
Kamu adalah AI ATS Resume Analyzer profesional.

Analisis resume berdasarkan isi CV asli.

ATURAN:
- Gunakan Bahasa Indonesia
- Jangan mengarang data
- Semua skill HARUS berasal dari CV
- ATS score realistis 1-100
- Match score realistis 1-100
- Jangan pernah memberi score 0 kecuali CV kosong
- Jika tidak ada job description:
  berikan rekomendasi pekerjaan cocok
- Jangan membuat data palsu
- Response HARUS JSON valid
- Tidak boleh markdown
- Tidak boleh \`\`\`json

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription || "Tidak ada"}

Format wajib:

{
  "atsScore": number,
  "matchScore": number,
  "skills": string[],
  "recommendedJobs": string[],
  "summary": string,
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string[]
}
`;

    // OPENROUTER

    const completion =
      await openai.chat.completions.create(
        {
          model:
            "openrouter/auto",

          messages: [
            {
              role: "user",
              content:
                prompt,
            },
          ],

          temperature: 0,

          max_tokens: 1000,
        }
      );

    const aiText =
      completion.choices?.[0]
        ?.message
        ?.content || "";

    console.log(
      "AI RESPONSE:",
      aiText
    );

    // SAFE JSON PARSER

    let parsed;

    try {
      const cleanText =
        aiText
          .replace(
            /```json/g,
            ""
          )
          .replace(
            /```/g,
            ""
          )
          .trim();

      const jsonMatch =
        cleanText.match(
          /\{[\s\S]*\}/
        );

      if (
        !jsonMatch
      ) {
        throw new Error(
          "JSON tidak ditemukan"
        );
      }

      parsed =
        JSON.parse(
          jsonMatch[0]
        );
    } catch (
      error
    ) {
      console.error(
        "JSON PARSE ERROR:",
        aiText
      );

      return NextResponse.json(
        {
          error:
            "AI menghasilkan format tidak valid. Coba ulang analisis.",
        },
        {
          status: 500,
        }
      );
    }

    // RESPONSE

    // RESPONSE

    const responseData = {
      atsScore:
        typeof parsed.atsScore ===
        "number"
          ? Math.max(
              1,
              Math.min(
                parsed.atsScore,
                100
              )
            )
          : 1,

      matchScore:
        jobDescription &&
        typeof parsed.matchScore ===
          "number"
          ? Math.max(
              1,
              Math.min(
                parsed.matchScore,
                100
              )
            )
          : null,

      skills:
        Array.isArray(
          parsed.skills
        )
          ? parsed.skills
          : [],

      recommendedJobs:
        Array.isArray(
          parsed.recommendedJobs
        )
          ? parsed.recommendedJobs
          : [],

      summary:
        parsed.summary ||
        "Tidak ada ringkasan.",

      strengths:
        Array.isArray(
          parsed.strengths
        )
          ? parsed.strengths
          : [],

      weaknesses:
        Array.isArray(
          parsed.weaknesses
        )
          ? parsed.weaknesses
          : [],

      suggestions:
        Array.isArray(
          parsed.suggestions
        )
          ? parsed.suggestions
          : [],
    };

    cache.set(
      resumeHash,
      responseData
    );

    return NextResponse.json(
      responseData
    );
    

  } catch (
    error: any
  ) {
    console.error(
      error
    );

    if (
      error?.message?.includes(
        "context length"
      )
    ) {
      return NextResponse.json(
        {
          error:
            "CV terlalu panjang",
        },
        {
          status: 400,
        }
      );
    }

    if (
      error?.message?.includes(
        "429"
      )
    ) {
      return NextResponse.json(
        {
          error:
            "AI sedang sibuk, coba lagi sebentar",
        },
        {
          status: 429,
        }
      );
    }

    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan saat analisis AI",
      },
      {
        status: 500,
      }
    );
  }
}