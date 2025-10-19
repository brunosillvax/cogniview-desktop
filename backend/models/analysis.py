from sqlalchemy import Column, String, Text, DateTime, Integer, Float, Boolean
from sqlalchemy.sql import func
from database.connection import Base
import uuid

class Analysis(Base):
    __tablename__ = "analyses"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    image = Column(Text, nullable=False)  # Base64 da imagem
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    explanation = Column(Text, nullable=True)
    mode = Column(String(20), nullable=False)  # 'quick' ou 'study'
    processing_time = Column(Integer, nullable=False)  # em milissegundos
    confidence = Column(Float, nullable=True)  # 0.0 a 1.0
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def to_dict(self):
        return {
            "id": self.id,
            "image": self.image,
            "question": self.question,
            "answer": self.answer,
            "explanation": self.explanation,
            "mode": self.mode,
            "processing_time": self.processing_time,
            "confidence": self.confidence,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }
