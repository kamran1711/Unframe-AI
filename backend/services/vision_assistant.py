import os
import cv2
import json
import logging
import base64
import numpy as np
from pathlib import Path
from typing import Dict, Any, List, Optional
import httpx
from backend.services.detector import detector

logger = logging.getLogger(__name__)

class VisionAssistantService:
    def __init__(self):
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "")
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")

    def _encode_image(self, image_path: str) -> str:
        with open(image_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")

    def _call_gemini_vision(self, image_path: str, prompt: str) -> Optional[str]:
        """Calls Gemini Flash Vision API if key is present."""
        if not self.gemini_api_key:
            return None
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_api_key}"
            img_b64 = self._encode_image(image_path)
            ext = Path(image_path).suffix.lower().replace(".", "")
            mime = f"image/{ext}" if ext in ["png", "webp", "jpeg", "jpg"] else "image/jpeg"

            payload = {
                "contents": [{
                    "parts": [
                        {"text": prompt},
                        {
                            "inline_data": {
                                "mime_type": mime,
                                "data": img_b64
                            }
                        }
                    ]
                }]
            }
            with httpx.Client(timeout=25.0) as client:
                res = client.post(url, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        if parts:
                            return parts[0].get("text", "")
        except Exception as e:
            logger.warning("Gemini Vision call failed: %s. Using local vision assistant.", e)
        return None

    def _analyze_image_stats(self, image_path: str) -> Dict[str, Any]:
        """Computes lightness, contrast, and dominant layout of image."""
        img = cv2.imread(image_path)
        if img is None:
            return {"brightness": 128, "contrast": 50, "is_bright": True}
        h, w = img.shape[:2]
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        brightness = float(np.mean(gray))
        contrast = float(np.std(gray))
        return {
            "brightness": round(brightness, 1),
            "contrast": round(contrast, 1),
            "is_bright": brightness > 140,
            "width": w,
            "height": h,
            "aspect_ratio": round(w / max(1, h), 2)
        }

    def chat_with_image(
        self,
        image_path: str,
        user_prompt: str,
        detected_objects: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """
        Conversational Vision AI:
        Accepts plain-English user instructions (e.g. 'remove the shoes', 'what should I declutter?').
        Interprets intent and returns structured action commands and natural-language responses.
        """
        prompt_lower = user_prompt.lower().strip()
        stats = self._analyze_image_stats(image_path)

        # 1. Try Gemini Vision if configured
        gemini_reply = self._call_gemini_vision(
            image_path,
            f"You are ClearCrowds AI, an interior photo decluttering and real estate staging assistant. "
            f"The user says: '{user_prompt}'. Provide a direct, concise, helpful response (max 3 sentences). "
            f"If they asked to remove something, specify what objects to remove."
        )
        if gemini_reply:
            # Check if user wanted to remove objects
            is_remove = any(w in prompt_lower for w in ["remove", "erase", "delete", "clean", "clear", "get rid of"])
            return {
                "response": gemini_reply.strip(),
                "action": "declutter" if is_remove else "chat",
                "target_prompt": user_prompt if is_remove else None,
                "confidence": 0.95
            }

        # 2. Local Intelligent Intent Engine
        declutter_triggers = ["remove", "delete", "erase", "clean", "clear", "get rid of", "strip", "declutter", "eliminate"]
        select_triggers = ["select", "highlight", "mark", "find", "locate", "point out", "show me"]
        staging_triggers = ["stage", "add", "place", "insert", "furnish", "put a", "decorate with"]
        advice_triggers = ["what should i", "how to improve", "tips", "analyze", "review", "suggestions", "score", "rate"]

        # A. Advice / Room Review Intent
        if any(trig in prompt_lower for trig in advice_triggers) or "what" in prompt_lower:
            clutter_count = len(detected_objects or [])
            clutter_names = [d.get("label", "item") for d in (detected_objects or [])][:4]
            clutter_str = ", ".join(clutter_names) if clutter_names else "loose cables and floor items"

            advice_text = (
                f"Room Analysis: The space has {'excellent natural lighting' if stats['is_bright'] else 'cozy warm lighting'} "
                f"with a {stats['aspect_ratio']} aspect composition. "
                f"I recommend removing {clutter_str} to maximize open floor visibility and increase perception of room depth by ~25%."
            )
            return {
                "response": advice_text,
                "action": "advice",
                "recommendations": [
                    f"Remove {clutter_str} to improve cleanliness score.",
                    "Ensure floor baseboards and wall lines remain continuous.",
                    "Use 4K Ultra-HD upscaling before publishing to listing portals."
                ],
                "lighting_assessment": "Optimal" if stats["is_bright"] else "Dim (consider increasing exposure)"
            }

        # B. Virtual Staging Intent
        if any(trig in prompt_lower for trig in staging_triggers):
            # Extract requested item
            item = "designer potted plant"
            if "plant" in prompt_lower: item = "plant"
            elif "sofa" in prompt_lower or "couch" in prompt_lower: item = "sofa"
            elif "bed" in prompt_lower: item = "bed"
            elif "table" in prompt_lower or "desk" in prompt_lower: item = "coffee_table"
            elif "rug" in prompt_lower: item = "rug"
            elif "art" in prompt_lower or "painting" in prompt_lower: item = "abstract_art"

            return {
                "response": f"Staging Assistant ready! Use the Virtual Staging panel or paint a target placement area to stage a {item}.",
                "action": "stage",
                "staging_item": item,
                "suggested_item": item
            }

        # C. Targeted Declutter or Selection Intent
        is_remove = any(trig in prompt_lower for trig in declutter_triggers)
        is_select = any(trig in prompt_lower for trig in select_triggers)

        # Extract target object nouns
        clean_query = prompt_lower
        for word in declutter_triggers + select_triggers + ["the", "all", "every", "please", "my", "this", "image", "photo", "around"]:
            clean_query = clean_query.replace(word, " ")
        clean_query = " ".join(clean_query.split()).strip()
        target_term = clean_query if clean_query else "clutter"

        # Query detector for the specific user term
        detected_targets = []
        try:
            detected_targets = detector.detect(
                image_path=image_path,
                custom_prompt=target_term,
                box_threshold=0.22,
                text_threshold=0.18
            )
        except Exception as e:
            logger.warning("Targeted detection query failed: %s", e)

        target_count = len(detected_targets)
        if target_count > 0:
            boxes = [d.box if hasattr(d, "box") else d["box"] for d in detected_targets]
            dict_detections = [d.model_dump() if hasattr(d, "model_dump") else d for d in detected_targets]
            action_verb = "Selected" if is_select else "Found and queued for removal"
            return {
                "response": f"{action_verb} {target_count} '{target_term}' instance{'s' if target_count > 1 else ''}. Click 'Erase' or trigger inpainting to remove.",
                "action": "declutter" if is_remove else "select",
                "target_prompt": target_term,
                "target_boxes": boxes,
                "detections": dict_detections,
                "count": target_count
            }
        else:
            return {
                "response": f"I scanned for '{target_term}' across the photograph. No obvious '{target_term}' was detected with high confidence. You can also brush over it manually using the Wand or Brush tool.",
                "action": "info",
                "target_prompt": target_term,
                "target_boxes": [],
                "count": 0
            }

    def generate_listing(
        self,
        image_path: str,
        platform: str = "Amazon",
        scene_prompt: str = "",
        feature_text: str = "",
        detected_objects: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """
        AI Listing Copy & Description Generator:
        Creates conversion-optimized titles, feature bullet points, and descriptions
        tailored to Amazon, Shopify, Airbnb, eBay, or MLS.
        """
        stats = self._analyze_image_stats(image_path)
        platform = platform or "Amazon"
        scene = scene_prompt.strip() or "Modern interior room with clean natural lighting and refined minimalist aesthetic"
        features = feature_text.strip() or "Ultra-clean layout, pristine finishes, spacious open floor plan"

        # Try Gemini first if key available
        gemini_prompt = (
            f"Generate high-converting e-commerce / listing marketing copy for the platform '{platform}'.\n"
            f"Scene Context: {scene}\n"
            f"Key Features: {features}\n"
            f"Provide JSON with keys: title (string), bullet_points (array of 4-5 strings), description (string), tags (array of 5 strings)."
        )
        gemini_text = self._call_gemini_vision(image_path, gemini_prompt)
        if gemini_text:
            try:
                # Strip markdown code blocks if present
                clean_json = gemini_text.strip()
                if "```json" in clean_json:
                    clean_json = clean_json.split("```json")[1].split("```")[0].strip()
                elif "```" in clean_json:
                    clean_json = clean_json.split("```")[1].split("```")[0].strip()
                parsed = json.loads(clean_json)
                parsed["platform"] = platform
                return parsed
            except Exception:
                pass

        # High-Quality Local Synthesizer
        if platform == "Amazon":
            title = f"{scene.split(',')[0]} - Premium Quality Professional Presentation ({features.split(',')[0]})"
            bullets = [
                f"PRISTINE VISUAL PRESENTATION: Professionally styled and decluttered to emphasize {features.lower()}.",
                f"ARCHITECTURAL BALANCE: Optimized with natural ambient lighting ({'high luminosity' if stats['is_bright'] else 'warm balanced exposure'}).",
                "VERSATILE MODERN APPEAL: Engineered for maximum visual clarity, clean lines, and distraction-free presentation.",
                "COMMERCIAL-GRADE SPECIFICATIONS: Formatted to meet Amazon A+ Content and hero photograph standards.",
                "100% DISTRACTION-FREE: AI-inspected surfaces ensuring continuous texture and zero loose visual clutter."
            ]
            desc = (
                f"Elevate your listing with this immaculate presentation. Featuring {scene.lower()}, "
                f"this scene showcases {features.lower()} in high fidelity. Every visual element has been calibrated "
                f"for optimal contrast, color accuracy, and premium appeal."
            )
            tags = ["Modern Interior", "Decluttered", "Commercial Listing", "Clean Aesthetic", "High Resolution"]

        elif platform == "Airbnb" or platform == "eBay":
            title = f"Bright & Peaceful {scene.split(',')[0]} • Prime Location & Immaculate Cleanliness"
            bullets = [
                "SUN-DRENCHED LIVING: Expansive open space with warm, welcoming ambient daylight throughout.",
                f"DESIGNER TOUCHES: Styled with {features.lower()} for a relaxing and productive stay.",
                "SPARKLING CLEAN: Meticulously decluttered with immaculate surfaces and serene atmosphere.",
                "FULLY EQUIPPED: Features comfortable modern furnishings and dedicated high-speed workspace options."
            ]
            desc = (
                f"Welcome to your serene retreat. This beautifully presented property offers {scene.lower()} "
                f"with {features.lower()}. Perfect for discerning guests seeking tranquility, elegance, and pristine comfort."
            )
            tags = ["Superhost Quality", "Pristine Space", "Airbnb Luxe", "Natural Light", "Quiet Retreat"]

        else: # Shopify / General E-Commerce
            title = f"The Minimalist Collection - {scene.split(',')[0]}"
            bullets = [
                f"SIGNATURE CRAFTSMANSHIP: Thoughtfully designed highlighting {features.lower()}.",
                "SUSTAINABLE & CLEAN: Zero visual noise, authentic textures, and true-to-life color temperature.",
                "DURABLE ELEGANCE: Crafted for modern homes and creative professionals.",
                "LIFESTYLE READY: Effortlessly complements both contemporary and classic spaces."
            ]
            desc = (
                f"Discover intentional living with our featured space. Showcasing {scene.lower()}, "
                f"this presentation highlights {features.lower()} for an authentic, refined brand experience."
            )
            tags = ["DTC Brand", "Modern Home", "Artisan Quality", "Clean Lines", "Eco Luxury"]

        return {
            "platform": platform,
            "title": title,
            "bullet_points": bullets,
            "description": desc,
            "tags": tags,
            "dimensions": f"{stats['width']}x{stats['height']}",
            "generated_by": "ClearCrowds Intelligent Vision Engine"
        }

vision_assistant = VisionAssistantService()
