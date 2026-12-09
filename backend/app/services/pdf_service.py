import re
import fitz  # PyMuPDF
from typing import List

def extract_text(file_path: str) -> str:
    """
    Extracts and cleans text from a PDF file using PyMuPDF.
    Raises ValueError if PDF is empty or corrupted.
    """
    try:
        doc = fitz.open(file_path)
    except Exception as e:
        raise ValueError(f"Failed to open PDF file: {e}")
    
    if len(doc) == 0:
        raise ValueError("PDF document is empty (has 0 pages).")
    
    full_text = []
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        text = page.get_text()
        if text:
            full_text.append(text)
            
    doc.close()
    
    combined_text = "\n".join(full_text)
    
    # Clean text: normalize whitespace, remove control chars, fix encoding issues
    cleaned_text = re.sub(r'\s+', ' ', combined_text).strip()
    
    if not cleaned_text:
        raise ValueError("No extractable text found in PDF document.")
        
    return cleaned_text

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    """
    Splits text by sentences, then aggregates sentences into chunks of about
    chunk_size words, maintaining an overlap of about overlap words.
    """
    # Simple regex to split text by sentences, keeping sentence boundaries
    sentence_endings = re.compile(r'(?<=[.!?])\s+')
    sentences = sentence_endings.split(text)
    
    chunks = []
    current_chunk_sentences = []
    current_word_count = 0
    
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
            
        sentence_word_count = len(sentence.split())
        
        # If a single sentence is exceptionally long, just chunk it by words later
        if sentence_word_count > chunk_size:
            # First, commit current chunk if it exists
            if current_chunk_sentences:
                chunks.append(" ".join(current_chunk_sentences))
                current_chunk_sentences = []
                current_word_count = 0
            
            # Direct word splitting for very long sentence
            words = sentence.split()
            for i in range(0, len(words), chunk_size - overlap):
                chunk_words = words[i:i + chunk_size]
                chunks.append(" ".join(chunk_words))
            continue
            
        if current_word_count + sentence_word_count > chunk_size:
            # Commit current chunk
            chunks.append(" ".join(current_chunk_sentences))
            
            # Start new chunk with overlap sentences
            # Backtrack to find overlap words
            overlap_sentences = []
            overlap_word_count = 0
            for prev_sentence in reversed(current_chunk_sentences):
                prev_word_count = len(prev_sentence.split())
                if overlap_word_count + prev_word_count <= overlap:
                    overlap_sentences.insert(0, prev_sentence)
                    overlap_word_count += prev_word_count
                else:
                    break
            
            current_chunk_sentences = overlap_sentences + [sentence]
            current_word_count = overlap_word_count + sentence_word_count
        else:
            current_chunk_sentences.append(sentence)
            current_word_count += sentence_word_count
            
    if current_chunk_sentences:
        chunks.append(" ".join(current_chunk_sentences))
        
    return chunks
