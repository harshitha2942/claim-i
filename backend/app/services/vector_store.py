"""
ClaimSense AI - Persistent Vector Store & Supabase pgvector Bridge
Stores 1536-dimensional embeddings with metadata filtering (document_id, claim_id, user_id, page_number)
and performs mathematical cosine similarity retrieval.
"""
import os
import json
import uuid
import math
import logging
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime

import numpy as np
from app.config import settings
from app.services.supabase_service import supabase_service

logger = logging.getLogger("claimsense.vector_store")

VECTOR_STORE_PATH = settings.TEMP_STORAGE_DIR / "vector_store.json"


class VectorRecord:
    def __init__(
        self,
        id: str,
        content: str,
        embedding: List[float],
        metadata: Dict[str, Any]
    ):
        self.id = id
        self.content = content
        self.embedding = embedding
        self.metadata = metadata

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "content": self.content,
            "embedding": self.embedding,
            "metadata": self.metadata
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "VectorRecord":
        return cls(
            id=data.get("id") or str(uuid.uuid4()),
            content=data.get("content", ""),
            embedding=data.get("embedding", []),
            metadata=data.get("metadata", {})
        )


class VectorStore:
    def __init__(self, persistence_path: Path = VECTOR_STORE_PATH):
        self.persistence_path = persistence_path
        self.records: List[VectorRecord] = []
        self._load()

    def _load(self):
        """Load vector store from persistent disk storage"""
        if self.persistence_path.exists():
            try:
                with open(self.persistence_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.records = [VectorRecord.from_dict(r) for r in data]
                logger.info(f"Loaded {len(self.records)} vector records from {self.persistence_path}")
            except Exception as e:
                logger.warning(f"Could not load vector store from {self.persistence_path}: {e}")
                self.records = []
        else:
            self.records = []

    def _save(self):
        """Persist vector records to disk"""
        try:
            self.persistence_path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.persistence_path, "w", encoding="utf-8") as f:
                json.dump([r.to_dict() for r in self.records], f)
        except Exception as e:
            logger.error(f"Error saving vector store to {self.persistence_path}: {e}")

    def insert(
        self,
        content: str,
        embedding: List[float],
        metadata: Dict[str, Any],
        record_id: Optional[str] = None
    ) -> str:
        """Insert a chunk with its 1536-dimensional embedding and metadata"""
        rid = record_id or str(uuid.uuid4())
        record = VectorRecord(id=rid, content=content, embedding=embedding, metadata=metadata)
        
        # Remove any existing record with same ID
        self.records = [r for r in self.records if r.id != rid]
        self.records.append(record)
        self._save()

        # If Supabase client connected, also attempt pgvector sync
        if supabase_service.is_connected and supabase_service.client:
            try:
                supabase_row = {
                    "id": rid,
                    "clause_id": metadata.get("clause_id", rid[:8]),
                    "clause_title": metadata.get("clause_title", "Document Chunk"),
                    "page_number": metadata.get("page_number", 1),
                    "content": content,
                    "embedding": embedding,
                    "coverage_status": metadata.get("coverage_status", "covered"),
                    "limit_rule": metadata.get("limit_rule")
                }
                # Target policy_chunks table if policy
                if metadata.get("document_type") == "Policy" or "policy_id" in metadata:
                    supabase_service.client.table("policy_chunks").upsert(supabase_row).execute()
            except Exception as se:
                logger.debug(f"Supabase pgvector remote sync notice: {se}")

        return rid

    def insert_batch(self, chunks: List[Dict[str, Any]]) -> int:
        """Insert multiple chunk records at once"""
        inserted_count = 0
        for item in chunks:
            self.insert(
                content=item["content"],
                embedding=item["embedding"],
                metadata=item["metadata"],
                record_id=item.get("id")
            )
            inserted_count += 1
        return inserted_count

    @staticmethod
    def _cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
        """Calculate mathematical cosine similarity between two float vectors"""
        if not vec_a or not vec_b or len(vec_a) != len(vec_b):
            return 0.0
        
        a = np.array(vec_a, dtype=np.float32)
        b = np.array(vec_b, dtype=np.float32)
        
        dot = np.dot(a, b)
        norm_a = np.linalg.norm(a)
        norm_b = np.linalg.norm(b)
        
        if norm_a == 0.0 or norm_b == 0.0:
            return 0.0
        
        sim = dot / (norm_a * norm_b)
        return float(np.clip(sim, -1.0, 1.0))

    def search(
        self,
        query_embedding: List[float],
        top_k: int = 4,
        policy_id: Optional[str] = None,
        claim_id: Optional[str] = None,
        user_id: Optional[str] = None,
        user_role: Optional[str] = "insurance",
        document_type: Optional[str] = None,
        min_similarity: float = 0.20
    ) -> List[Dict[str, Any]]:
        """
        Execute vector similarity search with security and metadata filtering.
        - Enforces multi-tenant isolation: customers can only view their own claims.
        - Returns ranked chunks with cosine similarity score.
        """
        scored_results: List[Tuple[float, VectorRecord]] = []

        for record in self.records:
            meta = record.metadata

            # 1. Access Control Filter
            rec_claim_id = meta.get("claim_id")
            rec_user_id = meta.get("user_id")
            rec_doc_type = meta.get("document_type")

            # Policy documents are publicly accessible to all roles
            is_policy = rec_doc_type == "Policy" or "policy_id" in meta

            if not is_policy:
                # Private claim document: Apply Row Level Security logic
                if user_role == "customer":
                    # Must match claim_id or user_id
                    if user_id and rec_user_id and rec_user_id != user_id:
                        continue
                    if claim_id and rec_claim_id and rec_claim_id != claim_id:
                        continue

            # 2. Scope Filters
            if policy_id and meta.get("policy_id") != policy_id:
                continue
            if claim_id and rec_claim_id and rec_claim_id != claim_id:
                continue
            if document_type and rec_doc_type != document_type:
                continue

            # 3. Vector Cosine Similarity
            sim = self._cosine_similarity(query_embedding, record.embedding)
            if sim >= min_similarity:
                scored_results.append((sim, record))

        # Sort descending by cosine similarity
        scored_results.sort(key=lambda x: x[0], reverse=True)

        results: List[Dict[str, Any]] = []
        for sim, rec in scored_results[:top_k]:
            meta = rec.metadata
            results.append({
                "id": rec.id,
                "content": rec.content,
                "similarity_score": round(sim, 4),
                "clause_id": meta.get("clause_id"),
                "clause_title": meta.get("clause_title"),
                "page_number": meta.get("page_number", 1),
                "source_document": meta.get("source_document") or meta.get("policy_name") or "Document",
                "coverage_status": meta.get("coverage_status", "Covered"),
                "limit_rule": meta.get("limit_rule"),
                "document_type": meta.get("document_type"),
                "claim_id": meta.get("claim_id"),
                "policy_id": meta.get("policy_id")
            })

        return results

    def clear(self):
        """Clear vector records (used for test resets)"""
        self.records = []
        self._save()


vector_store = VectorStore()
