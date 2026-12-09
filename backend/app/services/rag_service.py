import re
from typing import List, Dict, Any
from app.services.pdf_service import chunk_text
from app.services.gemini_service import generate_text

def find_relevant_chunks(chunks: List[str], query: str, top_k: int = 3) -> List[str]:
    """
    Finds the top_k most relevant chunks using simple term-frequency matching.
    """
    if not chunks:
        return []
        
    # Tokenize query into lowercase words
    query_words = set(re.findall(r'\w+', query.lower()))
    stop_words = {
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", 
        "with", "is", "are", "was", "were", "of", "that", "this", "it", "you", 
        "he", "she", "they", "we", "i", "how", "what", "why", "where", "who"
    }
    keywords = query_words - stop_words
    if not keywords:
        keywords = query_words
        
    scored_chunks = []
    for chunk in chunks:
        chunk_lower = chunk.lower()
        score = 0
        for kw in keywords:
            # Add occurrence weight
            score += chunk_lower.count(kw)
        scored_chunks.append((score, chunk))
        
    # Sort by score descending, keep top_k
    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    
    # If the highest score is 0, fall back to returning first few chunks
    if scored_chunks[0][0] == 0:
        return chunks[:top_k]
        
    return [chunk for score, chunk in scored_chunks[:top_k]]

async def answer_query_with_context(
    extracted_text: str, 
    query: str, 
    conversation_history: List[Dict[str, str]]
) -> Dict[str, Any]:
    """
    Processes the extracted text, finds relevant chunks, builds a prompt,
    and calls Gemini to get a context-aware answer.
    """
    # 1. Chunk the document
    chunks = chunk_text(extracted_text, chunk_size=500, overlap=50)
    
    # 2. Find top 3 relevant chunks
    relevant_chunks = find_relevant_chunks(chunks, query, top_k=3)
    context = "\n---\n".join(relevant_chunks)
    
    # 3. Format history
    formatted_history = ""
    for msg in conversation_history:
        role = "Student" if msg.get("role") == "user" else "Assistant"
        content = msg.get("content", "")
        formatted_history += f"{role}: {content}\n"
        
    # 4. Build prompt
    prompt = f"""You are an intelligent study assistant. Answer the student's question based ONLY on the provided document context.
If the answer isn't in the context, say "I couldn't find that in the document."

Document Context:
{context}

Conversation History:
{formatted_history}

Student Question: {query}

Provide a clear, educational answer with reference to the document. Do not make up facts.
"""
    
    # 5. Call Gemini
    reply = await generate_text(prompt)
    
    # Return answer along with the source chunks used
    return {
        "reply": reply,
        "sources": relevant_chunks
    }
