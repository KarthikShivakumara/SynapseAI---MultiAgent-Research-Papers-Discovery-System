import os
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import json
from dotenv import load_dotenv
from manager import ResearchManager

# Load environment variables
load_dotenv()

app = FastAPI(title="SynapseAI API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global manager instance
manager = ResearchManager()

class SearchRequest(BaseModel):
    query: str

class ExplainRequest(BaseModel):
    title: str
    abstract: str
    topic: str

class CompareRequest(BaseModel):
    papers: list

class ForecastRequest(BaseModel):
    topic: str

class TwinRequest(BaseModel):
    topic: str

@app.get("/")
async def root():
    return {"message": "Welcome to SynapseAI API", "status": "online"}

@app.post("/search")
async def search_research(payload: SearchRequest, background_tasks: BackgroundTasks):
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=400, detail="GROQ_API_KEY is missing in backend/.env")
    
    # Clear logs synchronously to prevent race conditions
    manager.logs = []
    
    # Run research in background
    background_tasks.add_task(manager.run_research, payload.query)
    return {"status": "processing", "query": payload.query}

@app.get("/logs")
async def get_logs():
    return {"logs": manager.get_logs()}

@app.get("/status")
async def get_status():
    return {
        "status": getattr(manager, "execution_status", "idle"),
        "logs": manager.get_logs(),
        "accuracy": getattr(manager, "latest_accuracy", None)
    }

@app.post("/clear")
async def clear_research():
    return await manager.clear_state()

@app.post("/clear-history")
async def clear_history():
    return await manager.clear_history()

@app.get("/papers")
async def get_papers():
    return manager.db.get_all_papers()

@app.get("/ideas")
async def get_ideas():
    return manager.db.get_all_ideas()

@app.get("/history")
async def get_history():
    return {"history": manager.db.get_history()}

@app.get("/archives")
async def get_archives():
    return {"archives": manager.db.get_archives()}

@app.post("/explain")
async def explain_paper(payload: ExplainRequest):
    return await manager.explain_paper(payload.title, payload.abstract, payload.topic)

@app.post("/compare")
async def compare_papers(payload: CompareRequest):
    return await manager.compare_papers(payload.papers)

@app.post("/forecast")
async def get_forecast(payload: ForecastRequest):
    return await manager.generate_forecast(payload.topic)

@app.post("/twin/research")
async def twin_research(payload: TwinRequest):
    return await manager.run_twin_research(payload.topic)

@app.get("/history/{id}")
async def get_session(id: int):
    session = manager.db.get_session(id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Generate graph specific to this session's papers
    graph = manager.graph.build_from_papers(session.get("papers", []))
    session["graph"] = graph
    return session

@app.get("/graph")
async def get_graph():
    papers = manager.db.get_all_papers()
    if not papers:
        return {"nodes": [], "edges": []}
    return manager.graph.build_from_papers(papers)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
