import pdf from "pdf-parse-fixed";

export async function parsePDF(
  file: File
) {

  const arrayBuffer =
    await file.arrayBuffer();

  const buffer =
    Buffer.from(arrayBuffer);

  const data =
    await pdf(buffer);

  return data.text;
}