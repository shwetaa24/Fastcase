"""
app/services/subscription_emails.py
===================================
Branded HTML Email Notification Templates for Advocate Chambers Subscriptions:
- subscription_activated
- renewal_reminder (7-day, 3-day, day-of)
- grace_period_warning
- subscription_expired / suspended

Note: Subscriptions lifecycle emails are suppressed per configuration.
Only Login Successful and Forgot Password Code emails are dispatched.
"""

import logging
from datetime import datetime

logger = logging.getLogger("subscription_emails")


async def send_subscription_activated_email(*args, **kwargs) -> bool:
    """Suppressed as requested: only login successful and password reset emails are sent."""
    logger.info("[Email] send_subscription_activated_email suppressed as per configuration.")
    return True


async def send_renewal_reminder_email(*args, **kwargs) -> bool:
    """Suppressed as requested: only login successful and password reset emails are sent."""
    logger.info("[Email] send_renewal_reminder_email suppressed as per configuration.")
    return True


async def send_grace_period_email(*args, **kwargs) -> bool:
    """Suppressed as requested: only login successful and password reset emails are sent."""
    logger.info("[Email] send_grace_period_email suppressed as per configuration.")
    return True


async def send_subscription_expired_email(*args, **kwargs) -> bool:
    """Suppressed as requested: only login successful and password reset emails are sent."""
    logger.info("[Email] send_subscription_expired_email suppressed as per configuration.")
    return True
