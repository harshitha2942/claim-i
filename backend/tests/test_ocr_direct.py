"""
Quick diagnostic to test PaddleOCR execution and output structure on an image.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from paddleocr import PaddleOCR

# 1. Create a test image
img = Image.new('RGB', (600, 200), color=(255, 255, 255))
d = ImageDraw.Draw(img)
d.text((20, 20), "Apollo Super Speciality Hospital", fill=(0, 0, 0))
d.text((20, 60), "Patient Name: Aarav Sharma", fill=(0, 0, 0))
d.text((20, 100), "UHID: UHID-994120", fill=(0, 0, 0))
d.text((20, 140), "Total Bill: Rs. 142500", fill=(0, 0, 0))

img_np = np.array(img)

# 2. Run PaddleOCR
ocr = PaddleOCR(use_angle_cls=False, lang='en')
result = ocr.ocr(img_np)
print("OCR RESULT TYPE:", type(result))
print("OCR RESULT CONTENT:", result)
