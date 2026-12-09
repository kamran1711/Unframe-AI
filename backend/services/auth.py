import base64
import hashlib
import hmac
import json
import logging
import time
from typing import Optional, Dict, Any
import httpx
from fastapi import Header, HTTPException
from backend.config import settings

logger = logging.getLogger(__name__)


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_download_token(
    resource_id: str,
    scope: str = "download",
    owner_id: Optional[str] = None,
    ttl_seconds: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Issues a short-lived, HMAC-SHA256 signed, resource-scoped download token
    for QR mobile downloads and temporary asset access.
    """
    ttl = ttl_seconds if ttl_seconds is not None else settings.DOWNLOAD_TOKEN_TTL_SECONDS
    exp = int(time.time()) + max(1, int(ttl))
    clean_rid = resource_id.rsplit(".", 1)[0] if "." in resource_id else resource_id

    payload = {
        "rid": clean_rid,
        "scp": scope,
        "uid": owner_id,
        "exp": exp,
    }
    payload_bytes = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    payload_b64 = _b64url_encode(payload_bytes)
    sig = hmac.new(
        settings.DOWNLOAD_TOKEN_SECRET.encode("utf-8"),
        payload_b64.encode("ascii"),
        hashlib.sha256,
    ).digest()
    token = f"{payload_b64}.{_b64url_encode(sig)}"
    return {"token": token, "expires_at": exp, "expires_in": ttl}


def verify_download_token(
    token: str,
    expected_resource_id: str,
    expected_scope: str = "download",
) -> Dict[str, Any]:
    """
    Validates signature, expiration, resource scope, and resource ID.
    Raises HTTP 401 on any mismatch, tampering, or expiration.
    """
    if not token or "." not in token:
        raise HTTPException(status_code=401, detail="Invalid download token format.")

    try:
        payload_b64, sig_b64 = token.split(".", 1)
        expected_sig = hmac.new(
            settings.DOWNLOAD_TOKEN_SECRET.encode("utf-8"),
            payload_b64.encode("ascii"),
            hashlib.sha256,
        ).digest()
        provided_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, provided_sig):
            raise HTTPException(status_code=401, detail="Invalid download token signature.")

        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Malformed download token.")

    now = int(time.time())
    if int(payload.get("exp", 0)) < now:
        raise HTTPException(status_code=401, detail="Download token has expired.")

    clean_expected = (
        expected_resource_id.rsplit(".", 1)[0]
        if "." in expected_resource_id
        else expected_resource_id
    )
    if payload.get("rid") != clean_expected:
        raise HTTPException(status_code=403, detail="Download token is not valid for this resource.")

    token_scope = payload.get("scp")
    if token_scope != expected_scope and not (
        expected_scope in ("upload", "output") and token_scope == "download"
    ):
        raise HTTPException(status_code=403, detail="Download token scope mismatch.")

    return payload


async def get_current_user(
    authorization: Optional[str] = Header(default=None)
) -> Optional[Dict[str, Any]]:
    """
    Verifies a Supabase Bearer JWT against Supabase GoTrue (/auth/v1/user).
    Fail-closed when settings.require_auth is True (always True in production):
    missing tokens, mock tokens, invalid/expired tokens, or unreachable Supabase
    are strictly rejected.
    """
    auth_required = settings.require_auth

    token = None
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()

    if not token:
        if auth_required:
            raise HTTPException(status_code=401, detail="Authentication required.")
        return None

    # Allow local demo/mock tokens ONLY in non-production when auth is not required
    if token.startswith(("mock_jwt_token_", "active_token_")):
        if auth_required:
            raise HTTPException(status_code=401, detail="Invalid or mock session token.")
        return {"id": "usr_demo", "is_mock": True}

    if not (settings.SUPABASE_URL and (settings.SUPABASE_KEY or settings.SUPABASE_SERVICE_ROLE_KEY)):
        if auth_required:
            raise HTTPException(status_code=503, detail="Authentication service is not configured.")
        return None

    supabase_url = settings.SUPABASE_URL.rstrip("/")
    api_key = settings.SUPABASE_KEY or settings.SUPABASE_SERVICE_ROLE_KEY

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            res = await client.get(
                f"{supabase_url}/auth/v1/user",
                headers={
                    "apikey": api_key,
                    "Authorization": f"Bearer {token}",
                },
            )
            if res.status_code == 200:
                user_data = res.json()
                if not isinstance(user_data, dict) or not user_data.get("id"):
                    raise HTTPException(status_code=401, detail="Invalid user payload from auth server.")
                return user_data

            if auth_required:
                raise HTTPException(status_code=401, detail="Invalid or expired access token.")
            return None
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("Supabase token verification failed: %s", exc)
        if auth_required:
            raise HTTPException(
                status_code=503,
                detail="Authentication verification unavailable. Please try again."
            )
        return None


async def enforce_and_deduct_credit(
    user: Optional[Dict[str, Any]],
    cost: int = 1
) -> None:
    """
    Server-side credit check and deduction against Supabase public.profiles.
    Fail-closed when settings.require_auth is True.
    """
    if not settings.require_auth or not user or user.get("is_mock"):
        return

    user_id = user.get("id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Authenticated user ID missing.")

    supabase_url = settings.SUPABASE_URL.rstrip("/")
    service_key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_KEY
    if not (supabase_url and service_key):
        raise HTTPException(status_code=503, detail="Billing/profile service is not configured.")

    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            prof_res = await client.get(
                f"{supabase_url}/rest/v1/profiles?id=eq.{user_id}&select=credits_remaining",
                headers=headers,
            )
            if prof_res.status_code != 200:
                raise HTTPException(status_code=503, detail="Unable to verify user credit balance.")
            rows = prof_res.json()
            if not rows:
                raise HTTPException(status_code=403, detail="User profile not found.")

            remaining = rows[0].get("credits_remaining", 0)
            if remaining < cost:
                raise HTTPException(
                    status_code=402,
                    detail="Insufficient studio credits. Please upgrade or top up your account."
                )

            patch_res = await client.patch(
                f"{supabase_url}/rest/v1/profiles?id=eq.{user_id}",
                headers=headers,
                json={"credits_remaining": remaining - cost},
            )
            if patch_res.status_code not in (200, 204):
                raise HTTPException(status_code=503, detail="Unable to deduct studio credit.")
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("Server-side credit check failed: %s", exc)
        raise HTTPException(status_code=503, detail="Credit verification service unavailable.")
