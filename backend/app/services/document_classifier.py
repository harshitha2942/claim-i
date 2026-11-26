"""
ClaimSense AI - Document Classifier
Classifies medical claim documents into official categories and rejects invalid or unrelated documents.
"""
import re
import logging
from typing import Dict, Any, Optional

from app.models.claim_schemas import DocumentClassification
from app.config import settings

logger = logging.getLogger("claimsense.classifier")

CATEGORIES = [
    "Hospital Bill",
    "Discharge Summary",
    "Prescription",
    "Laboratory Report",
    "Diagnostic Report",
    "Pharmacy Bill",
    "Medical Certificate",
    "Insurance Claim Form",
    "Other Supporting Documents",
    "Unclear Medical Document",
    "Unrelated or Unrecognized Documents"
]

# Strict Disqualifier Categories for Invalid & Non-Medical Documents
DISQUALIFIERS = {
    "movie_ticket": {
        "label": "Movie / Cinema Ticket",
        "keywords": [
            "pvr", "inox", "cinepolis", "cinemas", "cinema", "movie", "film", "showtime",
            "box office", "bookmyshow", "popcorn", "multiplex", "gold class",
            "ticket no", "cinema theatre", "movie theatre", "theatre hall", "interval",
            "screen 1", "screen 2", "screen 3", "screen 4", "recliner", "prime plus", "snack order"
        ]
    },
    "restaurant_bill": {
        "label": "Restaurant / Dining / Food Bill",
        "keywords": [
            "restaurant", "cafe", "bistro", "bar & kitchen", "table no", "table #", "waiter",
            "server", "takeaway", "zomato", "swiggy", "starbucks", "mcdonalds",
            "dominos", "pizza", "burger", "biryani", "starters", "main course", "dessert",
            "beverage", "mocktail", "cocktail", "cover charge", "service charge", "dine in",
            "food court", "bakery"
        ]
    },
    "shopping_invoice": {
        "label": "Shopping / Retail / E-Commerce Invoice",
        "keywords": [
            "amazon", "flipkart", "myntra", "retail", "apparel", "clothing", "footwear",
            "shoes", "fashion", "shopping", "order id", "tracking id", "sold by", "shipping address",
            "delivery partner", "package details", "t-shirt", "jeans", "handbag", "electronics store",
            "supermarket", "grocery store", "return policy"
        ]
    },
    "travel_ticket": {
        "label": "Travel Ticket / Transportation Booking",
        "keywords": [
            "boarding pass", "flight ticket", "airline", "airways", "indigo", "air india",
            "spicejet", "terminal", "pnr", "irctc", "railway ticket", "train ticket",
            "coach/berth", "bus ticket", "uber receipt", "ola receipt", "cab receipt", "trip fare",
            "boarding time", "departure time", "passenger name record"
        ]
    },
    "utilities_personal": {
        "label": "Utility Bill / Personal Record",
        "keywords": [
            "electricity bill", "power distribution", "water bill", "gas bill", "piped natural gas",
            "broadband bill", "wifi bill", "telecom", "mobile recharge", "salary slip", "payslip",
            "curriculum vitae", "resume", "rental agreement", "lease deed", "driving license",
            "vehicle registration"
        ]
    }
}

# Core clinical keywords required for ANY valid medical document
CORE_MEDICAL_INDICATORS = [
    "hospital", "clinic", "patient", "doctor", "dr.", "physician", "surgeon", "consultant",
    "nursing", "ipd", "opd", "admission", "discharge", "diagnosis", "clinical", "treatment",
    "medicine", "pharmacy", "radiology", "pathology", "surgery", "icu", "bed charges", "ot charges",
    "healthcare", "prescription", "rx", "investigation", "medical", "inpatient", "outpatient"
]

# Classification Rules for Valid Medical Document Categories
CLASSIFICATION_RULES = {
    "Hospital Bill": {
        "keywords": [
            "final bill", "inpatient bill", "ipd bill", "tax invoice", "bill of supply", "room rent",
            "bed charges", "icu charges", "nursing charges", "ot charges", "surgery charges",
            "consultation charges", "investigation charges", "hospital bill", "total amount",
            "net payable", "breakup", "discharge bill", "provisional bill", "gstin", "tpa desk",
            "bill no", "invoice no", "hospitalization expenses"
        ],
        "weight": 3.0
    },
    "Discharge Summary": {
        "keywords": [
            "discharge summary", "discharge card", "date of admission", "date of discharge",
            "clinical summary", "chief complaints", "history of presenting illness", "course in hospital",
            "condition on discharge", "discharge advice", "treatment given", "provisional diagnosis",
            "final diagnosis", "consultant in charge", "surgery performed", "operative notes",
            "allergies", "vital signs"
        ],
        "weight": 3.5
    },
    "Prescription": {
        "keywords": [
            "rx", "prescription", "tab.", "cap.", "syrup", "dosage", "once daily", "twice daily",
            "bid", "tid", "qid", "after food", "before food", "take orally", "medication chart",
            "physician prescription", "dr. signature", "sig:"
        ],
        "weight": 2.8
    },
    "Laboratory Report": {
        "keywords": [
            "laboratory report", "lab report", "pathology report", "hematology", "biochemistry",
            "haemoglobin", "wbc count", "rbc count", "platelet count", "serum creatinine", "blood urea",
            "lipid profile", "blood glucose", "urine analysis", "reference range", "specimen",
            "clinical pathology"
        ],
        "weight": 3.0
    },
    "Diagnostic Report": {
        "keywords": [
            "diagnostic report", "radiology report", "ultrasound", "usg", "x-ray", "ct scan",
            "mri scan", "ecg", "echocardiography", "impression:", "findings:", "radiological evaluation",
            "scan report", "contrast study", "imaging"
        ],
        "weight": 3.0
    },
    "Pharmacy Bill": {
        "keywords": [
            "pharmacy bill", "chemist", "drug store", "medical store", "batch no", "exp date",
            "expiry date", "mrp", "pharmaceuticals", "medicines bill", "pharma invoice", "retail drug"
        ],
        "weight": 2.8
    },
    "Medical Certificate": {
        "keywords": [
            "medical certificate", "certificate of fitness", "sickness certificate", "certified that mr",
            "certified that ms", "recommended rest", "fit to resume duties", "suffering from",
            "medical leave"
        ],
        "weight": 3.0
    },
    "Insurance Claim Form": {
        "keywords": [
            "claim form", "insurance claim form", "tpa claim form", "part a", "part b",
            "policyholder details", "details of primary insured", "claimant declaration",
            "hospital declaration", "irda claim form"
        ],
        "weight": 3.0
    }
}


class DocumentClassifier:
    def __init__(self):
        self.ai_provider = settings.AI_PROVIDER
        logger.info(f"DocumentClassifier initialized with provider: {self.ai_provider}")

    def classify(self, text: str, filename: str = "") -> DocumentClassification:
        """
        Classifies document text strictly based on actual content, structure, and clinical indicators.
        Rejects invalid or unrelated documents (movie tickets, restaurant bills, retail shopping invoices,
        travel tickets, empty/corrupted files) and prevents them from entering claim settlement.
        """
        lower_text = text.lower() if text else ""
        lower_name = filename.lower() if filename else ""

        # 1. Empty, Corrupted, or Insufficient Content Detection
        if len(lower_text.strip()) < 25:
            return DocumentClassification(
                document_type="Unrelated or Unrecognized Documents",
                confidence=0.95,
                is_related_to_claim=False,
                unrelated_reason="Document contains insufficient, blank, or unreadable content. Scanned document may be empty, unreadable or corrupt.",
                extracted_text_preview=text[:100] if text else "EMPTY"
            )

        # 1b. Unclear, Ambiguous or Degraded Medical Content Detection
        unclear_markers = [
            "unreadable", "illegible", "degraded scan", "blurred", "unclear note", "fragmented", "broken text"
        ]
        if any(um in lower_text for um in unclear_markers) or "unclear" in lower_name:
            return DocumentClassification(
                document_type="Unclear Medical Document",
                confidence=0.50,
                is_related_to_claim=False,
                unrelated_reason="Document contains ambiguous, illegible, or degraded medical text. Flagged for manual review.",
                extracted_text_preview=text[:300]
            )

        # 2. Strict Disqualifier Checks (Movie Tickets, Dining, Shopping, Travel, Utilities)
        for cat_key, disqualifier in DISQUALIFIERS.items():
            for kw in disqualifier["keywords"]:
                pattern = r'\b' + re.escape(kw) + r'\b'
                if re.search(pattern, lower_text) or kw in lower_name:
                    # Found an explicit non-medical disqualifier
                    reason = (
                        f"Document is identified as an invalid/unrelated non-medical document "
                        f"({disqualifier['label']}: matched indicator '{kw.upper()}'). "
                        f"Insurance claims strictly require legitimate healthcare treatment documentation."
                    )
                    logger.warning(f"Classification REJECT: {filename} matched disqualifier '{kw}' in {cat_key}")
                    return DocumentClassification(
                        document_type="Unrelated or Unrecognized Documents",
                        confidence=0.96,
                        is_related_to_claim=False,
                        unrelated_reason=reason,
                        extracted_text_preview=text[:300]
                    )

        # 3. Mandatory Healthcare / Clinical Indicators Check
        # Documents that have numbers/totals/dates but zero medical terms MUST NOT be accepted
        medical_matches = [m for m in CORE_MEDICAL_INDICATORS if re.search(r'\b' + re.escape(m) + r'\b', lower_text)]
        if not medical_matches:
            return DocumentClassification(
                document_type="Unrelated or Unrecognized Documents",
                confidence=0.93,
                is_related_to_claim=False,
                unrelated_reason="No identifiable clinical, hospital, pharmacy, or diagnostic billing terminology found in document text. Document appears unrelated to healthcare insurance claims.",
                extracted_text_preview=text[:300]
            )

        # 4. Score Document Content Against the 8 Medical Categories
        # IMPORTANT: Do not inject scores from filename, only evaluate actual extracted text!
        scores: Dict[str, float] = {cat: 0.0 for cat in CLASSIFICATION_RULES.keys()}

        for cat, rule in CLASSIFICATION_RULES.items():
            for kw in rule["keywords"]:
                count = len(re.findall(r'\b' + re.escape(kw) + r'\b', lower_text))
                if count > 0:
                    scores[cat] += min(count, 3) * rule["weight"]

        best_category = max(scores, key=scores.get)
        max_score = scores[best_category]

        # 5. Determine Classification and Confidence Thresholds
        if max_score >= 3.0:
            confidence = min(0.98, round(0.75 + (max_score / 30.0), 2))
            return DocumentClassification(
                document_type=best_category,
                confidence=confidence,
                is_related_to_claim=True,
                unrelated_reason=None,
                extracted_text_preview=text[:300]
            )
        elif max_score >= 1.5:
            return DocumentClassification(
                document_type=best_category,
                confidence=0.72,
                is_related_to_claim=True,
                unrelated_reason=None,
                extracted_text_preview=text[:300]
            )
        else:
            # Document has some medical words, but does not match any specific category strongly
            if len(medical_matches) >= 2:
                return DocumentClassification(
                    document_type="Other Supporting Documents",
                    confidence=0.65,
                    is_related_to_claim=True,
                    unrelated_reason=None,
                    extracted_text_preview=text[:300]
                )
            else:
                # Weak, ambiguous or corrupted medical text
                return DocumentClassification(
                    document_type="Unclear Medical Document",
                    confidence=0.50,
                    is_related_to_claim=False,
                    unrelated_reason="Document contains ambiguous or fragmented medical text with low classification confidence. Flagged for manual review.",
                    extracted_text_preview=text[:300]
                )


document_classifier = DocumentClassifier()
