/**
 * Simple resume parsing utilities for PDF and DOCX
 * Uses pdfjs-dist and mammoth (ensure installed).
 */
import * as pdfjsLib from "pdfjs-dist"
import mammoth from "mammoth"

const emailRe = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i
const phoneRe = /(\+?\d{1,3}[\s-]?)?(\(?\d{3}\)?[\s-]?)?[\d\s-]{7,12}/

export async function extractText(file: File): Promise<string> {
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    const data = await file.arrayBuffer()
    const pdf = await (pdfjsLib as any).getDocument({ data }).promise
    let text = ""
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      text += content.items.map((it:any) => it.str).join(" ") + "\n"
    }
    return text
  } else if (file.name.endsWith(".docx")) {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  } else {
    throw new Error("Unsupported file type: " + file.type)
  }
}

export function parseResumeText(text: string) {
  const email = text.match(emailRe)?.[0] || ""
  const phone = text.match(phoneRe)?.[0] || ""
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
  let name = ""
  for (const l of lines) {
    if (!l.includes(email) && !l.includes(phone) && l.length < 60 && !/experience|education|summary|skills/i.test(l)) {
      name = l
      break
    }
  }
  return { name, email, phone }
}
