from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class AttributeBase(BaseModel):
    name: str
    type: str # text, number, date, etc.

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    attributes: List[AttributeBase] = []

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class Project(ProjectBase):
    id: int
    created_at: datetime
    
    class Config:
        orm_mode = True

class RecordBase(BaseModel):
    data: Dict[str, Any]

class RecordCreate(RecordBase):
    pass

class RecordUpdate(RecordBase):
    pass

class Record(RecordBase):
    id: int
    project_id: int

    class Config:
        orm_mode = True
