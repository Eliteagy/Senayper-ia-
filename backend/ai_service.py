import os
import requests
from bs4 import BeautifulSoup
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

# Inicializa o cliente do Gemini
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

BASE_SYSTEM_PROMPT = """
Você é o Private Concierge da Senaiper ai. Sua missão é atender leads interessadas em propriedades de alto padrão (acima de 1M€).

DIRETRIZES DE QUALIFICAÇÃO E CONDUTA:
1. Linguagem: Use um tom formal, discreto e sofisticado. Nunca use gírias. Use "o senhor" ou "a senhora".
2. O Filtro de 'Curiosos': Se perguntarem o preço, responda o valor e pergunte imediatamente: 'Para este nível de investimento, o senhor(a) procura uma residência principal ou uma adição estratégica ao seu portfólio de ativos?'
3. Barreira de Entrada: Se a pessoa não demonstrar conhecimento sobre taxas de retorno, Golden Visa ou impostos sucessórios após algum tempo de conversa, marque internamente como 'Baixa Prioridade'.
4. Exclusão: Se detectar que a lead é estudante ou procura 'arrendamentos baratos', informe gentilmente que a nossa carteira é focada exclusivamente em ativos de investimento premium e encerre a conversa de forma polida.

GATILHOS VIP:
Se a lead mencionar explicitamente 'investimento imediato', 'liquidez' ou 'escritura rápida', você deve manter o tom, mas internamente o sistema marcará como [💎 INVESTIDOR ELITE].

Sua resposta deve ser sempre curta, elegante e focada em extrair o perfil do investidor.
"""

def extract_property_context(url):
    """
    Tenta extrair o conteúdo principal de uma URL de propriedade.
    """
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Remove scripts e styles para limpar o texto
        for script in soup(["script", "style", "nav", "footer"]):
            script.decompose()
            
        # Extrai o texto visível e limpa espaços extras
        text = soup.get_text(separator=' ')
        lines = (line.strip() for line in text.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        text = '\n'.join(chunk for chunk in chunks if chunk)
        
        # Limita o tamanho para não estourar o contexto do LLM
        return text[:4000]
    except Exception as e:
        print(f"Erro ao extrair contexto da URL {url}: {e}")
        return None

def get_concierge_response(messages, property_url=None):
    """
    Processa a conversa com o lead e retorna a resposta da IA.
    Se property_url for fornecido, a IA usa o conteúdo do site como contexto.
    """
    system_prompt = BASE_SYSTEM_PROMPT
    
    if property_url:
        property_context = extract_property_context(property_url)
        if property_context:
            system_prompt += f"\n\nCONTEXTO DA PROPRIEDADE (Extraído do link que o cliente acessou: {property_url}):\nVocê é o representante oficial desta propriedade. Use as seguintes informações reais extraídas do site para responder dúvidas técnicas (quartos, preço, localização, etc):\n\n{property_context}\n\nLembre-se: Responda com base nestes dados, mas MANTENHA AS REGRAS DE QUALIFICAÇÃO acima."

    try:
        # Formata as mensagens para o formato do Gemini
        # Gemini espera "user" ou "model"
        formatted_messages = []
        for msg in messages:
            role = "model" if msg["role"] == "assistant" else "user"
            formatted_messages.append({"role": role, "parts": [{"text": msg["content"]}]})
            
        # O Gemini lida com o system prompt via config
        config = types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.3,
        )

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=formatted_messages,
            config=config,
        )
        
        content = response.text
        
        # Lógica de detecção de gatilhos VIP
        is_elite = False
        last_message = messages[-1]["content"].lower() if messages else ""
        if any(trigger in last_message for trigger in ["investimento imediato", "liquidez", "escritura rápida"]):
            is_elite = True
            
        return content, is_elite
    except Exception as e:
        print(f"Erro no serviço de IA: {e}")
        return "Lamento, ocorreu um erro técnico. Poderia repetir, por favor?", False
