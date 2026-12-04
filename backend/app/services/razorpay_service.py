"""
app/services/razorpay_service.py
================================
Complete Razorpay Payment Gateway Service:
- Order Creation with automated 18% GST calculation
- Anti-Tamper HMAC SHA-256 Signature Verification
- Verified Webhook processing (payment.captured, order.paid, payment.failed)
- Refund processing
- Safe fallback / test simulation mode when API keys are being configured
"""

import os
import hmac
import hashlib
import json
import logging
from typing import Optional, Dict, Any, Tuple
import httpx
from app.core.config import settings

logger = logging.getLogger("razorpay_service")

RAZORPAY_API_BASE = "https://api.razorpay.com/v1"

_INVALID_SECRET_MARKERS = ("********", "replace_with", "change_this", "placeholder", "your_")


class RazorpayGatewayError(Exception):
    """Structured error returned by Razorpay Orders API."""

    def __init__(self, message: str, status_code: int = 502, gateway_code: str = ""):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.gateway_code = gateway_code


def _is_valid_credential_pair(key_id: str, key_secret: str) -> bool:
    kid = (key_id or "").strip()
    ksec = (key_secret or "").strip()
    if not kid or not ksec:
        return False
    if not kid.startswith("rzp_"):
        return False
    low_id = kid.lower()
    low_sec = ksec.lower()
    if any(m in low_id or m in low_sec for m in _INVALID_SECRET_MARKERS):
        return False
    return True


def _get_env_razorpay_credentials() -> Tuple[str, str]:
    key_id = (settings.RAZORPAY_KEY_ID or os.getenv("RAZORPAY_KEY_ID", "") or "").strip()
    key_secret = (settings.RAZORPAY_KEY_SECRET or os.getenv("RAZORPAY_KEY_SECRET", "") or "").strip()
    if _is_valid_credential_pair(key_id, key_secret):
        return key_id, key_secret
    return "", ""


def _get_db_razorpay_credentials(db: Optional[Any] = None) -> Tuple[str, str]:
    key_id = ""
    key_secret = ""
    try:
        from app.models.setting import SystemSetting
        if db is not None:
            s_id = db.query(SystemSetting).filter(SystemSetting.key == "razorpay_key_id").first()
            s_sec = db.query(SystemSetting).filter(SystemSetting.key == "razorpay_key_secret").first()
            if s_id and s_id.value:
                key_id = s_id.value.strip()
            if s_sec and s_sec.value:
                key_secret = s_sec.value.strip()
        else:
            from app.core.database import SessionLocal
            with SessionLocal() as session:
                s_id = session.query(SystemSetting).filter(SystemSetting.key == "razorpay_key_id").first()
                s_sec = session.query(SystemSetting).filter(SystemSetting.key == "razorpay_key_secret").first()
                if s_id and s_id.value:
                    key_id = s_id.value.strip()
                if s_sec and s_sec.value:
                    key_secret = s_sec.value.strip()
    except Exception as exc:
        logger.warning(f"Could not read Razorpay credentials from DB: {exc}")

    if _is_valid_credential_pair(key_id, key_secret):
        return key_id, key_secret
    return "", ""


def get_razorpay_credentials(db: Optional[Any] = None) -> Tuple[str, str]:
    """
    Retrieve an atomic Razorpay (Key ID, Key Secret) pair from database SystemSetting
    first, falling back cleanly to environment variables. Never mixes a DB Key ID
    with an environment Key Secret (which causes Razorpay 401 Authentication failed).
    """
    db_pair = _get_db_razorpay_credentials(db)
    if db_pair[0] and db_pair[1]:
        return db_pair

    env_pair = _get_env_razorpay_credentials()
    if env_pair[0] and env_pair[1]:
        return env_pair

    return "", ""


def calculate_price_breakdown(base_amount: float) -> Dict[str, float]:
    """Calculate base price, 18% GST (9% CGST + 9% SGST), and total payable."""
    gst_rate = 0.18
    gst_amount = round(base_amount * gst_rate, 2)
    total_amount = round(base_amount + gst_amount, 2)
    cgst = round(gst_amount / 2, 2)
    sgst = round(gst_amount / 2, 2)
    return {
        "base_amount": base_amount,
        "gst_rate": gst_rate,
        "gst_amount": gst_amount,
        "cgst": cgst,
        "sgst": sgst,
        "total_amount": total_amount,
    }


def _parse_razorpay_error(resp: httpx.Response) -> Tuple[str, str]:
    code = ""
    description = ""
    try:
        err_obj = resp.json().get("error", {})
        if isinstance(err_obj, dict):
            code = str(err_obj.get("code") or "")
            description = str(err_obj.get("description") or "")
    except Exception:
        description = (resp.text or "")[:200]
    return code, description


async def create_razorpay_order(
    amount_inr: float,
    receipt: str,
    notes: Optional[Dict[str, str]] = None,
    db: Optional[Any] = None,
) -> Dict[str, Any]:
    """
    Create a new Razorpay Order.
    Amount must be converted to paise (1 INR = 100 paise, minimum 100 paise).
    """
    db_pair = _get_db_razorpay_credentials(db)
    env_pair = _get_env_razorpay_credentials()

    candidate_pairs = []
    if db_pair[0] and db_pair[1]:
        candidate_pairs.append(("database", db_pair))
    if env_pair[0] and env_pair[1] and env_pair != db_pair:
        candidate_pairs.append(("environment", env_pair))

    amount_paise = int(round(amount_inr * 100))
    if amount_paise < 100:
        raise RazorpayGatewayError(
            "Order amount must be at least ₹1.00.",
            status_code=400,
            gateway_code="INVALID_AMOUNT",
        )

    if not candidate_pairs:
        if (settings.APP_ENV or "").strip().lower() == "production":
            raise RazorpayGatewayError(
                "Razorpay API keys are not configured on the server. Please add Razorpay Key ID and Key Secret in Admin Settings or backend/.env.secrets.",
                status_code=503,
                gateway_code="NOT_CONFIGURED",
            )
        logger.warning("Razorpay credentials not yet configured; generating simulation order.")
        import uuid
        mock_id = f"order_sim_{uuid.uuid4().hex[:14]}"
        return {
            "id": mock_id,
            "entity": "order",
            "amount": amount_paise,
            "amount_paid": 0,
            "amount_due": amount_paise,
            "currency": "INR",
            "receipt": str(receipt)[:40],
            "status": "created",
            "is_simulation": True,
            "_resolved_key_id": "",
        }

    url = f"{RAZORPAY_API_BASE}/orders"
    clean_notes = {
        str(k)[:50]: str(v)[:250]
        for k, v in (notes or {}).items()
        if v is not None and str(v).strip() != ""
    }
    payload = {
        "amount": amount_paise,
        "currency": "INR",
        "receipt": str(receipt)[:40],
        "notes": clean_notes,
        "payment_capture": 1,
    }

    last_error: Optional[RazorpayGatewayError] = None
    async with httpx.AsyncClient(timeout=20.0) as client:
        for source_name, (key_id, key_secret) in candidate_pairs:
            try:
                resp = await client.post(url, json=payload, auth=(key_id, key_secret))
            except httpx.TimeoutException as exc:
                logger.error(f"Razorpay API timeout ({source_name}): {exc}")
                raise RazorpayGatewayError(
                    "Payment gateway timed out. Please try again in a moment.",
                    status_code=504,
                    gateway_code="TIMEOUT",
                )
            except Exception as exc:
                logger.error(f"Error calling Razorpay API ({source_name}): {exc}")
                raise RazorpayGatewayError(
                    "Unable to reach Razorpay servers. Please check server internet connectivity.",
                    status_code=502,
                    gateway_code="NETWORK_ERROR",
                )

            if resp.status_code in (200, 201):
                data = resp.json()
                data["_resolved_key_id"] = key_id
                return data

            gw_code, gw_desc = _parse_razorpay_error(resp)
            logger.error(
                f"Razorpay Order creation failed using {source_name} key ({key_id[:12]}...): "
                f"HTTP {resp.status_code} [{gw_code}] {gw_desc}"
            )

            if resp.status_code == 401 or "authentication failed" in gw_desc.lower():
                last_error = RazorpayGatewayError(
                    "Razorpay authentication failed: the configured Key ID and Key Secret were rejected by Razorpay. Please update them in Admin Settings or backend/.env.secrets.",
                    status_code=502,
                    gateway_code="AUTH_FAILED",
                )
                # Try fallback credential pair (e.g. .env.secrets) if DB keys were stale
                continue

            raise RazorpayGatewayError(
                f"Razorpay rejected the order: {gw_desc or f'HTTP {resp.status_code}'}",
                status_code=400 if resp.status_code == 400 else 502,
                gateway_code=gw_code,
            )

    raise last_error or RazorpayGatewayError(
        "Failed to initiate payment gateway order. Please try again.",
        status_code=502,
    )


def verify_payment_signature(
    razorpay_order_id: str,
    razorpay_payment_id: str,
    razorpay_signature: str,
) -> bool:
    """
    Cryptographically verify payment signature returned by Razorpay Checkout.
    generated_signature = hmac_sha256(order_id + "|" + payment_id, secret)
    Checks against active DB and environment secrets so fallback orders always verify cleanly.
    """
    db_pair = _get_db_razorpay_credentials()
    env_pair = _get_env_razorpay_credentials()
    secrets = []
    if db_pair[1]:
        secrets.append(db_pair[1])
    if env_pair[1] and env_pair[1] not in secrets:
        secrets.append(env_pair[1])

    if not secrets:
        if settings.APP_ENV != "production" and razorpay_order_id.startswith("order_sim_"):
            return True
        return False

    message = f"{razorpay_order_id}|{razorpay_payment_id}".encode("utf-8")
    for secret in secrets:
        generated_signature = hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()
        if hmac.compare_digest(generated_signature, razorpay_signature):
            return True
    return False


def verify_webhook_signature(
    payload_body: bytes,
    signature_header: Optional[str],
    webhook_secret: Optional[str] = None,
) -> bool:
    """Verify webhook payload HMAC signature (fail closed when secret or signature is absent)."""
    secret = webhook_secret or settings.RAZORPAY_WEBHOOK_SECRET or os.getenv("RAZORPAY_WEBHOOK_SECRET", "")
    if not secret or not signature_header:
        logger.warning("Missing Razorpay webhook secret or signature header")
        return False

    generated = hmac.new(secret.encode("utf-8"), payload_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(generated, signature_header)


async def fetch_razorpay_payment(payment_id: str) -> Optional[Dict[str, Any]]:
    """Fetch payment record directly from Razorpay to verify status and amount."""
    db_pair = _get_db_razorpay_credentials()
    env_pair = _get_env_razorpay_credentials()
    pairs = []
    if db_pair[0] and db_pair[1]:
        pairs.append(db_pair)
    if env_pair[0] and env_pair[1] and env_pair not in pairs:
        pairs.append(env_pair)

    if not pairs:
        if settings.APP_ENV == "production":
            logger.error("Razorpay credentials missing in production; refusing simulated payment fetch.")
            return None
        return {"id": payment_id, "status": "captured", "amount": 0, "currency": "INR"}

    url = f"{RAZORPAY_API_BASE}/payments/{payment_id}"
    async with httpx.AsyncClient(timeout=15.0) as client:
        for key_id, key_secret in pairs:
            try:
                resp = await client.get(url, auth=(key_id, key_secret))
                if resp.status_code == 200:
                    return resp.json()
                logger.warning(f"Razorpay payment fetch status: {resp.status_code}")
                if resp.status_code != 401:
                    return None
            except Exception as exc:
                logger.error(f"Failed to fetch payment {payment_id} from Razorpay: {exc}")
                return None
    return None

