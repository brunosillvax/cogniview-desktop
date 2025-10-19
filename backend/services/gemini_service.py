import os
import time
import hashlib
import base64
from io import BytesIO
from PIL import Image
import google.generativeai as genai
from typing import Dict, Any, Optional
import json

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv('GEMINI_API_KEY')
        if self.api_key:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None
    
    def is_configured(self) -> bool:
        """Verificar se o serviço está configurado"""
        return self.api_key is not None and self.model is not None
    
    def _process_image(self, image_data: str) -> str:
        """Processar imagem base64 para formato adequado"""
        try:
            # Remover prefixo data:image se presente
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            # Decodificar base64
            image_bytes = base64.b64decode(image_data)
            
            # Abrir com PIL para otimizar
            image = Image.open(BytesIO(image_bytes))
            
            # Converter para RGB se necessário
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Redimensionar se muito grande (máximo 1920x1080)
            max_size = (1920, 1080)
            if image.size[0] > max_size[0] or image.size[1] > max_size[1]:
                image.thumbnail(max_size, Image.Resampling.LANCZOS)
            
            # Converter de volta para base64
            buffer = BytesIO()
            image.save(buffer, format='JPEG', quality=85, optimize=True)
            return base64.b64encode(buffer.getvalue()).decode('utf-8')
            
        except Exception as e:
            print(f"Erro ao processar imagem: {e}")
            return image_data
    
    def _generate_prompt(self, mode: str, context: Optional[str] = None) -> str:
        """Gerar prompt baseado no modo"""
        base_prompt = """
        Analise esta imagem que contém uma questão ou problema e forneça uma resposta detalhada.
        
        Instruções:
        1. Identifique claramente a pergunta ou problema na imagem
        2. Forneça uma resposta completa e precisa
        3. Se possível, inclua uma explicação do raciocínio
        4. Se houver fórmulas matemáticas, use notação LaTeX
        5. Se houver código, use formatação adequada
        6. Responda em português brasileiro
        """
        
        if mode == 'study':
            base_prompt += """
            
            IMPORTANTE: Esta é uma questão de estudo. Forneça uma resposta educativa que ajude no aprendizado, 
            explicando conceitos e metodologias de forma didática.
            """
        else:  # quick mode
            base_prompt += """
            
            IMPORTANTE: Esta é uma consulta rápida. Forneça uma resposta direta e objetiva.
            """
        
        if context:
            base_prompt += f"\n\nContexto adicional: {context}"
        
        return base_prompt
    
    async def analyze_image(self, image_data: str, mode: str = 'quick', context: Optional[str] = None) -> Dict[str, Any]:
        """Analisar imagem com Gemini"""
        if not self.is_configured():
            return {
                "success": False,
                "error": "Serviço Gemini não configurado. Verifique a chave API."
            }
        
        start_time = time.time()
        
        try:
            # Processar imagem
            processed_image = self._process_image(image_data)
            
            # Gerar prompt
            prompt = self._generate_prompt(mode, context)
            
            # Preparar dados para o Gemini
            image_part = {
                "mime_type": "image/jpeg",
                "data": processed_image
            }
            
            # Fazer requisição para o Gemini
            response = self.model.generate_content([prompt, image_part])
            
            processing_time = int((time.time() - start_time) * 1000)
            
            # Processar resposta
            response_text = response.text.strip()
            
            # Tentar extrair pergunta e resposta separadamente
            lines = response_text.split('\n')
            question = ""
            answer = ""
            explanation = ""
            
            # Procurar por padrões na resposta
            in_question = False
            in_answer = False
            in_explanation = False
            
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                
                # Detectar seção de pergunta
                if any(keyword in line.lower() for keyword in ['pergunta:', 'questão:', 'problema:', 'enunciado:']):
                    in_question = True
                    in_answer = False
                    in_explanation = False
                    question += line.replace('Pergunta:', '').replace('Questão:', '').replace('Problema:', '').replace('Enunciado:', '').strip()
                    continue
                
                # Detectar seção de resposta
                if any(keyword in line.lower() for keyword in ['resposta:', 'solução:', 'resultado:']):
                    in_question = False
                    in_answer = True
                    in_explanation = False
                    answer += line.replace('Resposta:', '').replace('Solução:', '').replace('Resultado:', '').strip()
                    continue
                
                # Detectar seção de explicação
                if any(keyword in line.lower() for keyword in ['explicação:', 'justificativa:', 'raciocínio:']):
                    in_question = False
                    in_answer = False
                    in_explanation = True
                    explanation += line.replace('Explicação:', '').replace('Justificativa:', '').replace('Raciocínio:', '').strip()
                    continue
                
                # Adicionar conteúdo à seção apropriada
                if in_question:
                    question += " " + line
                elif in_answer:
                    answer += " " + line
                elif in_explanation:
                    explanation += " " + line
                else:
                    # Se não está em nenhuma seção específica, assumir que é a resposta
                    answer += " " + line
            
            # Se não conseguiu separar, usar toda a resposta como answer
            if not answer.strip():
                answer = response_text
                question = "Questão identificada na imagem"
            
            # Calcular confiança baseada no tamanho e estrutura da resposta
            confidence = min(0.9, max(0.5, len(answer) / 1000))
            
            return {
                "success": True,
                "data": {
                    "question": question.strip(),
                    "answer": answer.strip(),
                    "explanation": explanation.strip() if explanation else None,
                    "confidence": confidence,
                    "processing_time": processing_time
                }
            }
            
        except Exception as e:
            processing_time = int((time.time() - start_time) * 1000)
            return {
                "success": False,
                "error": f"Erro na análise: {str(e)}",
                "processing_time": processing_time
            }
    
    def test_api_key(self, api_key: str) -> Dict[str, Any]:
        """Testar chave API"""
        try:
            # Configurar temporariamente
            genai.configure(api_key=api_key)
            test_model = genai.GenerativeModel('gemini-1.5-flash')
            
            # Fazer uma requisição de teste simples
            response = test_model.generate_content("Teste de conectividade")
            
            return {
                "success": True,
                "message": "Chave API válida"
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Chave API inválida: {str(e)}"
            }
