from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas
from .database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/projects/", response_model=schemas.Project)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db)):
    db_project = models.Project(
        name=project.name, 
        description=project.description,
        attributes=[attr.dict() for attr in project.attributes]
    )
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project

@app.get("/projects/", response_model=List[schemas.Project])
def read_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    projects = db.query(models.Project).offset(skip).limit(limit).all()
    return projects

@app.get("/projects/{project_id}", response_model=schemas.Project)
def read_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@app.put("/projects/{project_id}", response_model=schemas.Project)
def update_project(project_id: int, project: schemas.ProjectUpdate, db: Session = Depends(get_db)):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.name is not None:
        db_project.name = project.name
    if project.description is not None:
        db_project.description = project.description
    
    db.commit()
    db.refresh(db_project)
    return db_project

@app.delete("/projects/{project_id}", response_model=schemas.Project)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if db_project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    db.delete(db_project)
    db.commit()
    return db_project

@app.put("/projects/{project_id}/attributes", response_model=schemas.Project)
def update_project_attributes(project_id: int, attributes: List[schemas.AttributeBase], db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project.attributes = [attr.dict() for attr in attributes]
    db.commit()
    db.refresh(project)
    return project

@app.post("/projects/{project_id}/records/", response_model=schemas.Record)
def create_record(project_id: int, record: schemas.RecordCreate, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")

    db_record = models.Record(project_id=project_id, data=record.data)
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

@app.get("/projects/{project_id}/records/", response_model=List[schemas.Record])
def read_records(project_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    records = db.query(models.Record).filter(models.Record.project_id == project_id).offset(skip).limit(limit).all()
    return records

@app.put("/projects/{project_id}/records/{record_id}", response_model=schemas.Record)
def update_record(project_id: int, record_id: int, record: schemas.RecordUpdate, db: Session = Depends(get_db)):
    db_record = db.query(models.Record).filter(models.Record.id == record_id, models.Record.project_id == project_id).first()
    if db_record is None:
        raise HTTPException(status_code=404, detail="Record not found")
    
    db_record.data = record.data
    db.commit()
    db.refresh(db_record)
    return db_record

@app.delete("/projects/{project_id}/records/{record_id}", response_model=schemas.Record)
def delete_record(project_id: int, record_id: int, db: Session = Depends(get_db)):
    db_record = db.query(models.Record).filter(models.Record.id == record_id, models.Record.project_id == project_id).first()
    if db_record is None:
        raise HTTPException(status_code=404, detail="Record not found")
    
    db.delete(db_record)
    db.commit()
    return db_record

