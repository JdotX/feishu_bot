"""Feishu bot webhook — send messages via Feishu group robot webhook."""

import json
import time
import hmac
import hashlib
import base64
import os
import urllib.request
import urllib.error
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional


@dataclass
class BotConfig:
    app_id: str = ""
    app_secret: str = ""
    webhook_url: str = ""
    webhook_secret: str = ""


@dataclass
class SendResult:
    ok: bool
    code: int = -1
    msg: str = ""


class FeishuBot:
    """Feishu group robot client.

    Usage:
        bot = FeishuBot(webhook_url="...", webhook_secret="...")
        result = bot.send_text("Hello from Python")
    """

    def __init__(
        self,
        webhook_url: str = "",
        webhook_secret: str = "",
        config: Optional[BotConfig] = None,
    ):
        if config:
            self.webhook_url = config.webhook_url
            self.webhook_secret = config.webhook_secret
        else:
            self.webhook_url = webhook_url
            self.webhook_secret = webhook_secret

    # ── public API ──────────────────────────────────────────────

    def send_text(self, text: str) -> SendResult:
        """Send a plain text message to the group."""
        return self._send("text", {"text": text})

    # ── internal ────────────────────────────────────────────────

    def _sign(self, timestamp: int) -> str:
        secret = self.webhook_secret
        if not secret:
            return ""
        string_to_sign = f"{timestamp}\n{secret}"
        h = hmac.new(secret.encode("utf-8"), string_to_sign.encode("utf-8"), hashlib.sha256)
        return base64.b64encode(h.digest()).decode("utf-8")

    def _build_payload(self, msg_type: str, content: dict) -> dict:
        payload: dict = {
            "msg_type": msg_type,
            "content": json.dumps(content, ensure_ascii=False),
        }
        if self.webhook_secret:
            ts = int(time.time())
            payload["timestamp"] = str(ts)
            payload["sign"] = self._sign(ts)
        return payload

    def _send(self, msg_type: str, content: dict) -> SendResult:
        if not self.webhook_url:
            return SendResult(ok=False, msg="webhook_url is not set")

        payload = self._build_payload(msg_type, content)
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")

        req = urllib.request.Request(
            self.webhook_url,
            data=data,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                code = body.get("code", -1)
                msg = body.get("msg", "")
                return SendResult(ok=code == 0, code=code, msg=msg)
        except urllib.error.HTTPError as e:
            return SendResult(ok=False, code=e.code, msg=str(e))
        except Exception as e:
            return SendResult(ok=False, msg=str(e))


# ── helpers ─────────────────────────────────────────────────────

def load_config_from_env(path: Optional[Path] = None) -> BotConfig:
    """Load bot config from a .env file.

    Looks for ``.env`` in *path*, or walks up from CWD if not given.
    """
    if path is None:
        path = _find_dotenv()

    config = BotConfig()
    if not path or not path.exists():
        return config

    for line in path.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        key = key.strip()
        val = val.strip().strip("\"'")
        if key == "APP_ID":
            config.app_id = val
        elif key == "APP_SECRET":
            config.app_secret = val
        elif key == "WEBHOOK_URL":
            config.webhook_url = val
        elif key == "WEBHOOK_SECRET":
            config.webhook_secret = val

    return config


def _find_dotenv() -> Path:
    """Walk up from CWD / script dir looking for .env."""
    for start in (Path.cwd(), Path(__file__).resolve().parent.parent.parent):
        p = start / ".env"
        if p.exists():
            return p
    return Path.cwd() / ".env"
