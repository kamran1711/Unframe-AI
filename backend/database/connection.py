import json
import logging
from typing import List, Optional, Dict, Any
from pathlib import Path
import httpx
from backend.config import settings
from backend.database.models import ProjectRecord

logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self):
        self.backend_type = "local" # "supabase" | "mongodb" | "local"
        self.use_fallback = settings.USE_LOCAL_DB_FALLBACK
        self.client = None
        self.db = None
        self.collection = None
        self.supabase_url = settings.SUPABASE_URL.rstrip('/') if settings.SUPABASE_URL else ""
        self.supabase_key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_KEY or ""
        self.local_file: Path = settings.DATA_DIR / "projects_db.json"
        self._init_local_db()

    def _init_local_db(self):
        if not self.local_file.exists():
            with open(self.local_file, "w", encoding="utf-8") as f:
                json.dump({}, f)

    def _supabase_headers(self) -> Dict[str, str]:
        return {
            "apikey": self.supabase_key,
            "Authorization": f"Bearer {self.supabase_key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        }

    async def connect(self):
        # 1. Try Supabase first if configured
        if self.supabase_url and self.supabase_key:
            try:
                test_url = f"{self.supabase_url}/rest/v1/projects?limit=1"
                async with httpx.AsyncClient(timeout=4.0) as http_client:
                    res = await http_client.get(test_url, headers=self._supabase_headers())
                    if res.status_code in (200, 206):
                        self.backend_type = "supabase"
                        self.use_fallback = False
                        logger.info("✓ Connected to Supabase PostgreSQL at %s", self.supabase_url)
                        return
                    else:
                        logger.warning("Supabase ping returned status %d. Falling back.", res.status_code)
            except Exception as e:
                logger.warning("Supabase connection check failed (%s). Falling back.", e)

        # 2. Try MongoDB if configured
        if not settings.USE_LOCAL_DB_FALLBACK and settings.MONGODB_URI:
            try:
                from motor.motor_asyncio import AsyncIOMotorClient
                self.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=1500)
                await self.client.admin.command('ping')
                self.db = self.client[settings.DATABASE_NAME]
                self.collection = self.db["projects"]
                self.backend_type = "mongodb"
                self.use_fallback = False
                logger.info("Connected to MongoDB at %s", settings.MONGODB_URI)
                return
            except Exception as e:
                logger.warning("MongoDB connection failed (%s). Using local storage adapter fallback.", e)

        # 3. Local fallback
        self.backend_type = "local"
        self.use_fallback = True
        logger.info("Using local JSON file storage database adapter.")

    async def disconnect(self):
        if self.client:
            self.client.close()

    def _read_local(self) -> Dict[str, Any]:
        try:
            with open(self.local_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}

    def _write_local(self, data: Dict[str, Any]):
        with open(self.local_file, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

    def _to_supabase_dict(self, project: ProjectRecord) -> Dict[str, Any]:
        doc = project.model_dump(by_alias=False)
        return {
            "id": doc.get("id"),
            "project_name": doc.get("project_name", "Untitled Project"),
            "original_image_path": doc.get("original_image_path", ""),
            "original_image_url": doc.get("original_image_url"),
            "output_image_path": doc.get("output_image_path"),
            "output_image_url": doc.get("output_image_url"),
            "mask_image_path": doc.get("mask_image_path"),
            "status": doc.get("status", "created"),
            "image_width": doc.get("image_width"),
            "image_height": doc.get("image_height"),
            "detected_objects": doc.get("detected_objects", []),
            "selected_objects": doc.get("selected_objects", []),
            "processing_details": doc.get("processing_details", {}),
            "created_at": doc.get("created_at")
        }

    async def save_project(self, project: ProjectRecord) -> ProjectRecord:
        # Supabase PostgreSQL
        if self.backend_type == "supabase" and self.supabase_url:
            try:
                payload = self._to_supabase_dict(project)
                headers = self._supabase_headers()
                headers["Prefer"] = "resolution=merge-duplicates,return=representation"
                url = f"{self.supabase_url}/rest/v1/projects"
                async with httpx.AsyncClient(timeout=8.0) as http_client:
                    res = await http_client.post(url, headers=headers, json=payload)
                    if res.status_code in (200, 201):
                        return project
                    else:
                        logger.error("Supabase write failed with status %d: %s", res.status_code, res.text)
            except Exception as e:
                logger.error("Supabase write exception: %s, falling back to local", e)

        # MongoDB
        if self.backend_type == "mongodb" and self.collection is not None:
            doc = project.model_dump(by_alias=True)
            try:
                await self.collection.update_one({"_id": doc["_id"]}, {"$set": doc}, upsert=True)
                return project
            except Exception as e:
                logger.error("Mongo write error: %s, falling back to local file", e)

        # Local JSON fallback
        doc = project.model_dump(by_alias=True)
        local_data = self._read_local()
        local_data[doc["_id"]] = doc
        self._write_local(local_data)
        return project

    async def get_project(self, project_id: str) -> Optional[ProjectRecord]:
        # Supabase PostgreSQL
        if self.backend_type == "supabase" and self.supabase_url:
            try:
                url = f"{self.supabase_url}/rest/v1/projects?id=eq.{project_id}&select=*"
                async with httpx.AsyncClient(timeout=6.0) as http_client:
                    res = await http_client.get(url, headers=self._supabase_headers())
                    if res.status_code == 200:
                        rows = res.json()
                        if rows and len(rows) > 0:
                            row = rows[0]
                            row["_id"] = row.get("id")
                            return ProjectRecord(**row)
            except Exception as e:
                logger.error("Supabase read error: %s", e)

        # MongoDB
        if self.backend_type == "mongodb" and self.collection is not None:
            try:
                doc = await self.collection.find_one({"_id": project_id})
                if doc:
                    return ProjectRecord(**doc)
            except Exception as e:
                logger.error("Mongo read error: %s", e)

        # Local JSON fallback
        local_data = self._read_local()
        doc = local_data.get(project_id)
        if doc:
            return ProjectRecord(**doc)
        return None

    async def list_projects(self, limit: int = 50, user_id: Optional[str] = None) -> List[ProjectRecord]:
        # Supabase PostgreSQL
        if self.backend_type == "supabase" and self.supabase_url:
            try:
                query = f"order=created_at.desc&limit={limit}&select=*"
                if user_id:
                    query = f"user_id=eq.{user_id}&" + query
                url = f"{self.supabase_url}/rest/v1/projects?{query}"
                async with httpx.AsyncClient(timeout=6.0) as http_client:
                    res = await http_client.get(url, headers=self._supabase_headers())
                    if res.status_code == 200:
                        rows = res.json()
                        results = []
                        for row in rows:
                            row["_id"] = row.get("id")
                            results.append(ProjectRecord(**row))
                        return results
            except Exception as e:
                logger.error("Supabase list error: %s", e)

        # MongoDB
        if self.backend_type == "mongodb" and self.collection is not None:
            results = []
            try:
                filter_q = {"user_id": user_id} if user_id else {}
                cursor = self.collection.find(filter_q).sort("created_at", -1).limit(limit)
                async for doc in cursor:
                    results.append(ProjectRecord(**doc))
                return results
            except Exception as e:
                logger.error("Mongo list error: %s", e)

        # Local JSON fallback
        local_data = self._read_local()
        items = list(local_data.values())
        if user_id:
            items = [x for x in items if x.get("user_id") == user_id]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return [ProjectRecord(**item) for item in items[:limit]]

    async def delete_project(self, project_id: str) -> bool:
        """Deletes a project record from Supabase, MongoDB, or local JSON storage."""
        # Supabase
        if self.backend_type == "supabase" and self.supabase_url:
            try:
                url = f"{self.supabase_url}/rest/v1/projects?id=eq.{project_id}"
                async with httpx.AsyncClient(timeout=6.0) as http_client:
                    res = await http_client.delete(url, headers=self._supabase_headers())
                    if res.status_code in [200, 204]:
                        return True
            except Exception as e:
                logger.error("Supabase delete error: %s", e)

        # MongoDB
        if self.backend_type == "mongodb" and self.collection is not None:
            try:
                res = await self.collection.delete_one({"_id": project_id})
                return res.deleted_count > 0
            except Exception as e:
                logger.error("Mongo delete error: %s", e)

        # Local JSON fallback
        local_data = self._read_local()
        if project_id in local_data:
            del local_data[project_id]
            self._write_local(local_data)
            return True
        return False

    async def find_project_by_asset_id(self, asset_id: str) -> Optional[ProjectRecord]:
        """Finds the owning project for an uploaded image, output image, mask, or intermediate stage."""
        clean_id = asset_id.rsplit(".", 1)[0] if "." in asset_id else asset_id
        direct = await self.get_project(clean_id)
        if direct:
            return direct

        projects = await self.list_projects(limit=200)
        for p in projects:
            for path_str in (p.output_image_path, p.mask_image_path, p.original_image_path):
                if path_str and Path(path_str).stem == clean_id:
                    return p
            inter = (p.processing_details or {}).get("intermediate_paths") or {}
            for path_str in inter.values():
                if path_str and Path(str(path_str)).stem == clean_id:
                    return p
        return None

db_manager = DatabaseManager()
