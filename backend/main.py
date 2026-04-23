from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import ai_service
import whatsapp_service
from database import SessionLocal, LeadSession, ChatMessage

app = FastAPI(title="Senaiper AI - Private Concierge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependência do BD
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ChatMessageModel(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    session_id: str
    messages: List[ChatMessageModel]
    utm_source: Optional[str] = None
    utm_campaign: Optional[str] = None
    property_url: Optional[str] = None

class ChatResponse(BaseModel):
    content: str
    is_elite: bool

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    # Verifica/cria a sessão
    db_session = db.query(LeadSession).filter(LeadSession.id == request.session_id).first()
    if not db_session:
        db_session = LeadSession(
            id=request.session_id,
            utm_source=request.utm_source,
            utm_campaign=request.utm_campaign
        )
        db.add(db_session)
        db.commit()

    # Salva a última mensagem do usuário
    user_msg = request.messages[-1]
    if user_msg.role == 'user':
        db_msg = ChatMessage(session_id=request.session_id, role=user_msg.role, content=user_msg.content)
        db.add(db_msg)
        db.commit()

    # Gera resposta da IA passando o link da propriedade se houver
    messages_list = [{"role": m.role, "content": m.content} for m in request.messages]
    response_text, is_elite = ai_service.get_concierge_response(messages_list, request.property_url)
    
    # Atualiza status da lead
    if is_elite and not db_session.is_elite:
        db_session.is_elite = True
        db.commit()
        whatsapp_service.send_elite_alert(user_msg.content)

    # Salva resposta da IA
    ai_msg = ChatMessage(session_id=request.session_id, role='assistant', content=response_text)
    db.add(ai_msg)
    db.commit()
    
    return ChatResponse(content=response_text, is_elite=is_elite)

# Endpoints do Dashboard Administrativo
@app.get("/api/leads")
async def get_leads(db: Session = Depends(get_db)):
    # Retorna as leads mais recentes primeiro
    leads = db.query(LeadSession).order_by(LeadSession.created_at.desc()).all()
    return [{"id": l.id, "created_at": l.created_at, "is_elite": l.is_elite, "utm_source": l.utm_source, "utm_campaign": l.utm_campaign} for l in leads]

@app.get("/api/leads/{session_id}/messages")
async def get_lead_messages(session_id: str, db: Session = Depends(get_db)):
    messages = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.created_at.asc()).all()
    return [{"role": m.role, "content": m.content, "created_at": m.created_at} for m in messages]

@app.get("/")
async def root():
    return {"status": "Senaiper AI Backend está online e operante."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
