from sqlalchemy import Column, Integer, String, JSON, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    attributes = Column(JSON, default=list) # List of dicts: [{"name": "Age", "type": "number"}]

    records = relationship("Record", back_populates="project", cascade="all, delete-orphan")

class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    data = Column(JSON, default=dict) # Dict: {"Age": 25, "Name": "Alice"}

    project = relationship("Project", back_populates="records")
