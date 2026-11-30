"""
app/services/ticket_emails.py
=============================
Email notification templates and dispatchers for Support Tickets & Help Center.
Uses send_email from app.services.email_service for verified delivery via Brevo / VPS SMTP.
"""

import os
import logging
from datetime import datetime
from app.services.email_service import send_email

logger = logging.getLogger("ticket_emails")


async def send_ticket_created_notification(
    user_email: str,
    user_name: str,
    ticket_number: str,
    subject: str,
    category: str,
    priority: str,
    description: str,
    admin_emails: list[str] | None = None,
) -> bool:
    """Suppressed: only Login Successful and Password Reset Code emails are dispatched."""
    logger.info("[Email] send_ticket_created_notification suppressed per configuration.")
    return True


async def send_ticket_reply_notification(
    to_email: str,
    recipient_name: str,
    ticket_number: str,
    subject: str,
    reply_message: str,
    sender_name: str,
    is_admin_reply: bool,
) -> bool:
    """Suppressed: only Login Successful and Password Reset Code emails are dispatched."""
    logger.info("[Email] send_ticket_reply_notification suppressed per configuration.")
    return True


async def send_ticket_status_notification(
    user_email: str,
    user_name: str,
    ticket_number: str,
    subject: str,
    new_status: str,
) -> bool:
    """Suppressed: only Login Successful and Password Reset Code emails are dispatched."""
    logger.info("[Email] send_ticket_status_notification suppressed per configuration.")
    return True

