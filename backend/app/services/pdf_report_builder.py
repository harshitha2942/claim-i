"""
ClaimSense AI - PDF Report Builder
Generates professional, regulatory-compliant Insurance Claim Assessment PDF reports
using ReportLab with multi-page layout, structured tables, risk meters, and disclaimers.
"""
import io
import os
import logging
from typing import Dict, Any, List
from datetime import datetime

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, HRFlowable
)

logger = logging.getLogger("claimsense.pdf_builder")


class PDFReportBuilder:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._init_custom_styles()

    def _init_custom_styles(self):
        self.styles.add(ParagraphStyle(
            name='ReportTitle',
            parent=self.styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=18,
            leading=22,
            textColor=colors.HexColor('#0f172a')
        ))
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=12,
            leading=16,
            textColor=colors.HexColor('#0f766e'),
            spaceBefore=10,
            spaceAfter=6
        ))
        self.styles.add(ParagraphStyle(
            name='ReportBody',
            parent=self.styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            leading=13,
            textColor=colors.HexColor('#334155')
        ))
        self.styles.add(ParagraphStyle(
            name='ReportBodyBold',
            parent=self.styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=9,
            leading=13,
            textColor=colors.HexColor('#0f172a')
        ))
        self.styles.add(ParagraphStyle(
            name='DisclaimerText',
            parent=self.styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=8,
            leading=11,
            textColor=colors.HexColor('#64748b')
        ))

    def build_assessment_pdf(self, report: Dict[str, Any]) -> bytes:
        """Render complete 8-section report as PDF bytes"""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )
        story = []

        # Header Title
        story.append(Paragraph("<b>ClaimSense AI</b> — Healthcare Insurance Claim Assessment", self.styles['ReportTitle']))
        story.append(Paragraph(
            f"Official Assessment & Verification Report | Generated: {report.get('generated_at', datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC'))} | Version: {report.get('version', 1)}",
            self.styles['ReportBody']
        ))
        story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#0d9488'), spaceBefore=8, spaceAfter=12))

        # Executive Metrics Box
        sec1 = report.get("section_1_claim_summary", {})
        claimed = report.get("claimed_amount", 0.0)
        recommended = report.get("recommended_payable_amount", 0.0)
        risk_score = report.get("overall_risk_score", 15)
        risk_cat = report.get("risk_category", "Low")

        metrics_data = [
            [
                Paragraph("<b>Claim ID</b>", self.styles['ReportBody']),
                Paragraph(f"<b>{sec1.get('claim_id', 'N/A')}</b>", self.styles['ReportBodyBold']),
                Paragraph("<b>Overall Risk Level</b>", self.styles['ReportBody']),
                Paragraph(f"<b>{risk_cat.upper()} ({risk_score}/100)</b>", self.styles['ReportBodyBold']),
            ],
            [
                Paragraph("<b>Claimed Amount</b>", self.styles['ReportBody']),
                Paragraph(f"₹{claimed:,.2f}", self.styles['ReportBodyBold']),
                Paragraph("<b>Recommended Payable</b>", self.styles['ReportBody']),
                Paragraph(f"<font color='#0d9488'><b>₹{recommended:,.2f}</b></font>", self.styles['ReportBodyBold']),
            ]
        ]
        t_metrics = Table(metrics_data, colWidths=[120, 150, 130, 140])
        t_metrics.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(t_metrics)
        story.append(Spacer(1, 10))

        # Section 1: Claim Summary
        story.append(Paragraph("Section 1 — Claim & Patient Summary", self.styles['SectionHeader']))
        s1_data = [
            [Paragraph("<b>Patient Name:</b>", self.styles['ReportBody']), Paragraph(str(sec1.get('patient_name', 'N/A')), self.styles['ReportBody'])],
            [Paragraph("<b>Treating Hospital:</b>", self.styles['ReportBody']), Paragraph(str(sec1.get('hospital_name', 'N/A')), self.styles['ReportBody'])],
            [Paragraph("<b>Policy Number:</b>", self.styles['ReportBody']), Paragraph(str(sec1.get('policy_number', 'N/A')), self.styles['ReportBody'])],
            [Paragraph("<b>Admission / Discharge:</b>", self.styles['ReportBody']), Paragraph(f"{sec1.get('admission_date', 'N/A')} to {sec1.get('discharge_date', 'N/A')}", self.styles['ReportBody'])],
            [Paragraph("<b>Admitting Diagnosis:</b>", self.styles['ReportBody']), Paragraph(str(sec1.get('diagnosis', 'N/A')), self.styles['ReportBody'])],
        ]
        t_s1 = Table(s1_data, colWidths=[150, 390])
        t_s1.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f1f5f9')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(t_s1)
        story.append(Spacer(1, 10))

        # Section 3: Documents Received
        story.append(Paragraph("Section 3 — Documents Ingested & Classification", self.styles['SectionHeader']))
        docs_received = report.get("section_3_documents_received", [])
        doc_table_rows = [[
            Paragraph("<b>File Name</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>Classification</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>OCR Status</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>Related to Claim</b>", self.styles['ReportBodyBold'])
        ]]
        for d in docs_received:
            rel_txt = "Yes" if d.get("is_related_to_claim", True) else "<font color='red'><b>NO (Flagged)</b></font>"
            doc_table_rows.append([
                Paragraph(str(d.get("filename", "Doc")), self.styles['ReportBody']),
                Paragraph(str(d.get("document_type", "Other")), self.styles['ReportBody']),
                Paragraph(str(d.get("ocr_status", "Completed")), self.styles['ReportBody']),
                Paragraph(rel_txt, self.styles['ReportBody'])
            ])
        if len(doc_table_rows) == 1:
            doc_table_rows.append([Paragraph("No documents uploaded", self.styles['ReportBody']), Paragraph("-", self.styles['ReportBody']), Paragraph("-", self.styles['ReportBody']), Paragraph("-", self.styles['ReportBody'])])
        t_docs = Table(doc_table_rows, colWidths=[180, 140, 110, 110])
        t_docs.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e2e8f0')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#94a3b8')),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(t_docs)
        story.append(Spacer(1, 10))

        # Section 4: Policy Evidence
        story.append(Paragraph("Section 4 — Insurance Policy Evidence (RAG Retrieval)", self.styles['SectionHeader']))
        policy_clauses = report.get("section_4_policy_evidence", [])
        p_table_rows = [[
            Paragraph("<b>Clause ID</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>Clause Title & Rule</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>Page Ref</b>", self.styles['ReportBodyBold']),
            Paragraph("<b>Applicability</b>", self.styles['ReportBodyBold'])
        ]]
        for pc in policy_clauses:
            p_table_rows.append([
                Paragraph(str(pc.get("clause_id", "SEC")), self.styles['ReportBodyBold']),
                Paragraph(f"<b>{pc.get('clause_title', '')}</b><br/>{pc.get('matched_text', '')[:140]}...", self.styles['ReportBody']),
                Paragraph(f"Page {pc.get('source_page', 1)}", self.styles['ReportBody']),
                Paragraph(str(pc.get("coverage_status", "Covered")), self.styles['ReportBody'])
            ])
        t_policy = Table(p_table_rows, colWidths=[70, 310, 60, 100])
        t_policy.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#e2e8f0')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#94a3b8')),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(t_policy)
        story.append(Spacer(1, 10))

        # Section 5: Verification Results
        story.append(Paragraph("Section 5 — Verification Findings & Audits", self.styles['SectionHeader']))
        sec5 = report.get("section_5_verification_results", {})
        b_res = sec5.get("bill_calculation", {})
        d_res = sec5.get("date_verification", {})
        c_res = sec5.get("cross_document", {})

        story.append(Paragraph(
            f"<b>Bill Calculation:</b> {b_res.get('calculation_notes', 'Verified')} "
            f"(Itemized: ₹{b_res.get('itemized_sum', 0):,.2f} | Discrepancy: ₹{b_res.get('discrepancy_amount', 0):,.2f})",
            self.styles['ReportBody']
        ))
        story.append(Spacer(1, 3))
        story.append(Paragraph(
            f"<b>Date Verification:</b> Sequence Valid: {d_res.get('is_sequence_valid', True)} | Length of Stay: {d_res.get('duration_days', 1)} days",
            self.styles['ReportBody']
        ))
        story.append(Spacer(1, 3))
        story.append(Paragraph(
            f"<b>Cross-Document Consistency:</b> Score {c_res.get('consistency_score', 100)}/100 | {c_res.get('observations', 'Consistent')}",
            self.styles['ReportBody']
        ))
        story.append(Spacer(1, 10))

        # Section 6: Integrity Findings
        story.append(Paragraph("Section 6 — Document Integrity & Anomaly Indicators", self.styles['SectionHeader']))
        sec6 = report.get("section_6_integrity_findings", {})
        findings_list = sec6.get("findings", [])
        if findings_list:
            for f in findings_list:
                sev_color = "red" if f.get("severity") in ["high", "critical"] else "orange"
                story.append(Paragraph(
                    f"• <font color='{sev_color}'><b>[{f.get('severity', 'info').upper()}] {f.get('title', '')}:</b></font> {f.get('description', '')}",
                    self.styles['ReportBody']
                ))
        else:
            story.append(Paragraph("No document tampering, metadata irregularities, or duplicate invoice patterns detected.", self.styles['ReportBody']))
        story.append(Spacer(1, 10))

        # Section 7: Missing Documents
        story.append(Paragraph("Section 7 — Missing Documents Checklist", self.styles['SectionHeader']))
        sec7 = report.get("section_7_missing_documents", [])
        if sec7:
            for m in sec7:
                story.append(Paragraph(
                    f"• <b>[{m.get('priority', 'Required')}] {m.get('document_type', '')}:</b> {m.get('reason', '')}",
                    self.styles['ReportBody']
                ))
        else:
            story.append(Paragraph("All required claim documentation is present and accounted for.", self.styles['ReportBody']))
        story.append(Spacer(1, 10))

        # Section 8: AI Assessment & Recommendations
        story.append(Paragraph("Section 8 — AI Assessment & Adjudicator Recommendation", self.styles['SectionHeader']))
        sec8 = report.get("section_8_ai_assessment", {})
        story.append(Paragraph(f"<b>Overall Assessment:</b> {report.get('advisory_summary', 'Assessment completed.')}", self.styles['ReportBody']))
        story.append(Spacer(1, 4))
        story.append(Paragraph(f"<b>Recommended Action for Human Reviewer:</b> {sec8.get('recommended_next_action', 'Proceed to authorized decision.')}", self.styles['ReportBodyBold']))
        story.append(Spacer(1, 12))

        # Sign-off and Statutory Disclaimer
        disclaimer_box = [
            [Paragraph(f"<b>LEGAL NOTICE & STATUTORY DISCLAIMER:</b> {report.get('disclaimer', '')}", self.styles['DisclaimerText'])],
            [Paragraph("<b>Authorized Reviewer Signature: ____________________________________    Date: ________________</b>", self.styles['ReportBodyBold'])]
        ]
        t_disc = Table(disclaimer_box, colWidths=[540])
        t_disc.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#94a3b8')),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(t_disc)

        doc.build(story)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes


pdf_report_builder = PDFReportBuilder()
