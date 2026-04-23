import os
from twilio.rest import Client
from dotenv import load_dotenv

load_dotenv()

# Configurações do Twilio
account_sid = os.getenv("TWILIO_ACCOUNT_SID")
auth_token = os.getenv("TWILIO_AUTH_TOKEN")
from_whatsapp_number = os.getenv("TWILIO_PHONE_NUMBER")
to_whatsapp_number = os.getenv("CONSULTOR_PHONE_NUMBER")

client = Client(account_sid, auth_token)

def send_elite_alert(lead_info):
    """
    Envia um alerta urgente para o WhatsApp do Consultor Humano.
    """
    try:
        message_body = f"🚨 [💎 INVESTIDOR ELITE] 🚨\n\nUma nova lead de alta prioridade foi detectada!\n\nDetalhes: {lead_info}\n\nPor favor, assuma o atendimento imediatamente."
        
        message = client.messages.create(
            body=message_body,
            from_=from_whatsapp_number,
            to=to_whatsapp_number
        )
        return message.sid
    except Exception as e:
        print(f"Erro ao enviar alerta WhatsApp: {e}")
        return None
