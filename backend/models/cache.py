from sqlalchemy import Column, String, Text, DateTime, Integer
from sqlalchemy.sql import func
from database.connection import Base
import uuid

class CacheEntry(Base):
    __tablename__ = "cache_entries"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    image_hash = Column(String(64), nullable=False, unique=True)  # SHA-256 hash
    result_data = Column(Text, nullable=False)  # JSON serializado do resultado
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_accessed = Column(DateTime(timezone=True), server_default=func.now())
    access_count = Column(Integer, default=0)
    
    def to_dict(self):
        return {
            "id": self.id,
            "image_hash": self.image_hash,
            "result_data": self.result_data,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "last_accessed": self.last_accessed.isoformat() if self.last_accessed else None,
            "access_count": self.access_count
        }
