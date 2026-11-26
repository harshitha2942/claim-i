"""
ClaimSense AI - OCR Engine
Multi-engine OCR pipeline supporting PDF (native electronic and scanned images), JPG, JPEG, PNG.
Powered by PaddleOCR (PP-OCRv6) with OpenCV image preprocessing and PyMuPDF page rendering.
"""
import io
import os
import re
import logging
from typing import Dict, Any, List, Tuple
from pathlib import Path

import fitz  # PyMuPDF
import numpy as np
from PIL import Image

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

try:
    import pytesseract
    PYTESSERACT_AVAILABLE = True
except ImportError:
    PYTESSERACT_AVAILABLE = False

try:
    from paddleocr import PaddleOCR
    PADDLE_AVAILABLE = True
except ImportError:
    PADDLE_AVAILABLE = False

logger = logging.getLogger("claimsense.ocr")


class OCREngine:
    def __init__(self):
        self.tesseract_available = PYTESSERACT_AVAILABLE
        self.paddle_ocr = None
        if PADDLE_AVAILABLE:
            try:
                # enable_mkldnn=False avoids the oneDNN PIR attribute instruction issue on Windows
                self.paddle_ocr = PaddleOCR(lang='en', enable_mkldnn=False)
                logger.info("PaddleOCR engine loaded and active (PP-OCRv6 with oneDNN bypass for Windows stability).")
            except Exception as pe:
                logger.warning(f"PaddleOCR initialization notice: {pe}")
        logger.info(
            f"OCREngine initialized. PyMuPDF: True, OpenCV: {CV2_AVAILABLE}, "
            f"PaddleOCR: {bool(self.paddle_ocr)}, Tesseract: {self.tesseract_available}"
        )

    def preprocess_image(self, pil_image: Image.Image) -> Image.Image:
        """Apply noise reduction, contrast enhancement, and formatting for OCR accuracy"""
        # Ensure RGB mode
        if pil_image.mode != 'RGB':
            pil_image = pil_image.convert('RGB')

        if not CV2_AVAILABLE:
            return pil_image

        try:
            open_cv_image = np.array(pil_image)
            # Convert to LAB color space for adaptive contrast enhancement on L channel
            lab = cv2.cvtColor(open_cv_image, cv2.COLOR_RGB2LAB)
            l, a, b = cv2.split(lab)

            # 1. CLAHE Contrast Enhancement
            clahe = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8))
            cl = clahe.apply(l)

            # Recombine and convert back to RGB
            limg = cv2.merge((cl, a, b))
            enhanced_rgb = cv2.cvtColor(limg, cv2.COLOR_LAB2RGB)

            return Image.fromarray(enhanced_rgb)
        except Exception as e:
            logger.warning(f"Image preprocessing fallback to raw: {e}")
            return pil_image

    def extract_from_image(self, image_bytes: bytes) -> Dict[str, Any]:
        """Extract text from JPG, JPEG, PNG image using OCR"""
        try:
            pil_image = Image.open(io.BytesIO(image_bytes))
            processed_img = self.preprocess_image(pil_image)

            text = ""
            confidence = 0.85
            method = "OCR"
            lines: List[str] = []
            conf_scores: List[float] = []

            # 1. Try PaddleOCR first
            if self.paddle_ocr:
                try:
                    np_img = np.array(processed_img)
                    if len(np_img.shape) == 2:
                        np_img = cv2.cvtColor(np_img, cv2.COLOR_GRAY2RGB) if CV2_AVAILABLE else np.stack([np_img]*3, axis=-1)

                    # Predict with PaddleOCR 3.x / PaddleX
                    res = list(self.paddle_ocr.predict(np_img))
                    if res:
                        first = res[0]
                        # PaddleX 3.x dict format
                        if isinstance(first, dict) and "rec_texts" in first:
                            rec_texts = first.get("rec_texts", [])
                            rec_scores = first.get("rec_scores", [])
                            for t, s in zip(rec_texts, rec_scores):
                                if t and str(t).strip():
                                    lines.append(str(t).strip())
                                    conf_scores.append(float(s))
                            if lines:
                                text = "\n".join(lines)
                                confidence = sum(conf_scores) / len(conf_scores) if conf_scores else 0.90
                                method = "PADDLE_OCR_V3"
                        # PaddleOCR 2.x legacy format
                        elif isinstance(first, (list, tuple)):
                            for line in first:
                                if isinstance(line, (list, tuple)) and len(line) >= 2:
                                    text_cand = str(line[1][0]).strip()
                                    score_cand = float(line[1][1])
                                    if text_cand:
                                        lines.append(text_cand)
                                        conf_scores.append(score_cand)
                            if lines:
                                text = "\n".join(lines)
                                confidence = sum(conf_scores) / len(conf_scores) if conf_scores else 0.85
                                method = "PADDLE_OCR_V2"
                except Exception as p_err:
                    logger.warning(f"PaddleOCR extraction fallback: {p_err}")

            # 2. Secondary fallback to Tesseract if Paddle didn't yield text
            if not text and self.tesseract_available:
                try:
                    data = pytesseract.image_to_data(processed_img, output_type=pytesseract.Output.DICT)
                    words = [data['text'][i] for i in range(len(data['text'])) if data['text'][i].strip()]
                    tess_confs = [float(data['conf'][i]) for i in range(len(data['conf'])) if data['text'][i].strip() and float(data['conf'][i]) > 0]
                    text = " ".join(words)
                    if tess_confs:
                        confidence = sum(tess_confs) / (len(tess_confs) * 100.0)
                    method = "TESSERACT_OCR"
                except Exception as t_err:
                    logger.warning(f"Tesseract execution notice: {t_err}")

            return {
                "text": text.strip(),
                "page_count": 1,
                "confidence": round(confidence, 2),
                "method": method,
                "word_count": len(text.split())
            }
        except Exception as e:
            logger.error(f"Error extracting from image: {e}")
            return {"text": "", "page_count": 1, "confidence": 0.0, "method": "FAILED", "error": str(e), "word_count": 0}

    def extract_from_pdf(self, pdf_bytes: bytes) -> Dict[str, Any]:
        """Extract text from PDF (both electronic/native text and scanned image pages)"""
        full_text = []
        page_count = 0
        method_used = "PDF_DIRECT"
        total_confidence = 0.95

        try:
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            page_count = len(doc)

            for page_idx in range(page_count):
                page = doc[page_idx]
                page_text = page.get_text("text").strip()

                # If page has embedded electronic text
                if len(page_text) > 40:
                    full_text.append(f"--- [Page {page_idx + 1}] ---\n" + page_text)
                else:
                    # Page appears to be scanned image! Render to pixmap and run OCR
                    method_used = "PDF_SCANNED_OCR"
                    pix = page.get_pixmap(dpi=150)
                    img_bytes = pix.tobytes("png")
                    ocr_res = self.extract_from_image(img_bytes)
                    if ocr_res.get("text"):
                        full_text.append(f"--- [Page {page_idx + 1} (OCR)] ---\n" + ocr_res["text"])
                    total_confidence = min(total_confidence, ocr_res.get("confidence", 0.75))

            combined_text = "\n\n".join(full_text)
            return {
                "text": combined_text,
                "page_count": page_count,
                "confidence": round(total_confidence, 2),
                "method": method_used,
                "word_count": len(combined_text.split())
            }
        except Exception as e:
            logger.error(f"Error parsing PDF: {e}")
            return {"text": "", "page_count": 0, "confidence": 0.0, "method": "FAILED", "error": str(e), "word_count": 0}

    def extract_document(self, file_bytes: bytes, filename: str) -> Dict[str, Any]:
        """Universal entry point for PDF, JPG, JPEG, PNG, WEBP, TIFF"""
        ext = filename.lower().split('.')[-1] if '.' in filename else ''
        if ext == 'pdf':
            return self.extract_from_pdf(file_bytes)
        elif ext in ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'bmp']:
            return self.extract_from_image(file_bytes)
        else:
            try:
                return self.extract_from_pdf(file_bytes)
            except Exception:
                return self.extract_from_image(file_bytes)


ocr_engine = OCREngine()
