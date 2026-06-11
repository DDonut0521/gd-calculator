import { Router, type Request, type Response } from "express";
import multer from "multer";
import {
  analyzePdfWithAi,
  PdfAnalyzerError,
} from "../services/aiPdfAnalyzer.js";

const MAX_PDF_FILE_SIZE_BYTES = 50 * 1024 * 1024;

const upload = multer({
  limits: {
    fileSize: MAX_PDF_FILE_SIZE_BYTES,
  },
  storage: multer.memoryStorage(),
  fileFilter(_request, file, callback) {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      callback(new Error("ONLY_PDF_ALLOWED"));
      return;
    }

    callback(null, true);
  },
});

export const analyzePdfRouter = Router();

analyzePdfRouter.post("/", (request: Request, response: Response) => {
  upload.single("pdf")(request, response, async (uploadError) => {
    if (uploadError) {
      response.status(400).json({
        error:
          uploadError instanceof multer.MulterError &&
          uploadError.code === "LIMIT_FILE_SIZE"
            ? "PDF 檔案不可超過 50MB。"
            : "請上傳 PDF 檔案。",
      });
      return;
    }

    const file = request.file;

    if (!file) {
      response.status(400).json({ error: "請選擇要解析的 PDF 檔案。" });
      return;
    }

    try {
      const result = await analyzePdfWithAi({
        buffer: file.buffer,
        fileName: file.originalname,
        mimeType: file.mimetype || "application/pdf",
      });

      response.json(result);
    } catch (error) {
      if (error instanceof PdfAnalyzerError) {
        response.status(error.statusCode).json({ error: error.message });
        return;
      }

      console.error(error);
      response.status(500).json({
        error: "AI 解析 PDF 時發生未預期錯誤，請稍後再試。",
      });
    }
  });
});
