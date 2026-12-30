"""Persistent storage helper for TonuinoHA."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store

from .const import (
    ATTR_DEVICE_NAME,
    ATTR_FRIENDLY_NAME,
    ATTR_MEDIA_CONTENT_ID,
    ATTR_MEDIA_CONTENT_TYPE,
    ATTR_MEDIA_PLAYER,
    ATTR_MODE,
    ATTR_THUMBNAIL,
    ATTR_TITLE,
    ATTR_UID,
    DEFAULT_MEDIA_CONTENT_TYPE,
    MODE_SINGLE,
    SIGNAL_STATE_UPDATED,
    STORAGE_KEY,
    STORAGE_VERSION,
    VALID_MODES,
)


def normalize_uid(uid: str) -> str:
    """Normalize an NFC UID string."""
    return "".join(uid.split()).replace("-", "").replace(":", "").upper()


class TonuinoHAStore:
    """Manage persistent NFC tag-to-media mappings and last scanned state."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the store."""
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY
        )
        self._data: dict[str, Any] = {
            "mappings": {},
            "last_scanned": None,
        }

    async def async_load(self) -> None:
        """Load stored data from disk."""
        stored = await self._store.async_load()
        if isinstance(stored, dict):
            raw_mappings = stored.get("mappings", {})
            mappings: dict[str, dict[str, Any]] = {}
            if isinstance(raw_mappings, dict):
                for uid, entry in raw_mappings.items():
                    if isinstance(entry, dict) and entry.get(ATTR_MEDIA_CONTENT_ID):
                        norm = normalize_uid(str(uid))
                        raw_mode = entry.get(ATTR_MODE, MODE_SINGLE)
                        mode = raw_mode if raw_mode in VALID_MODES else MODE_SINGLE
                        mappings[norm] = {
                            ATTR_UID: norm,
                            ATTR_TITLE: entry.get(ATTR_TITLE) or entry[ATTR_MEDIA_CONTENT_ID],
                            ATTR_MEDIA_CONTENT_ID: entry[ATTR_MEDIA_CONTENT_ID],
                            ATTR_MEDIA_CONTENT_TYPE: entry.get(
                                ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE
                            ),
                            ATTR_MODE: mode,
                            ATTR_THUMBNAIL: entry.get(ATTR_THUMBNAIL),
                            "updated_at": entry.get("updated_at"),
                        }
            self._data = {
                "mappings": mappings,
                "last_scanned": stored.get("last_scanned"),
            }

    async def _async_save_and_notify(self) -> None:
        """Persist data and notify listeners."""
        await self._store.async_save(self._data)
        async_dispatcher_send(self.hass, SIGNAL_STATE_UPDATED)

    @property
    def mappings(self) -> dict[str, dict[str, Any]]:
        """Return all NFC tag mappings."""
        return self._data["mappings"]

    @property
    def last_scanned(self) -> dict[str, Any] | None:
        """Return the last scanned tag info."""
        return self._data["last_scanned"]

    def get_mapping(self, uid: str) -> dict[str, Any] | None:
        """Look up a mapping by UID."""
        return self._data["mappings"].get(normalize_uid(uid))

    async def async_set_last_scanned(
        self,
        uid: str,
        *,
        media_player: str | None = None,
        device_name: str | None = None,
        friendly_name: str | None = None,
    ) -> dict[str, Any]:
        """Record the most recently scanned NFC tag."""
        norm = normalize_uid(uid)
        info = {
            ATTR_UID: norm,
            ATTR_MEDIA_PLAYER: media_player,
            ATTR_DEVICE_NAME: device_name,
            ATTR_FRIENDLY_NAME: friendly_name,
            "timestamp": datetime.now(UTC).isoformat(),
        }
        self._data["last_scanned"] = info
        await self._async_save_and_notify()
        return info

    async def async_bind_tag(
        self,
        uid: str,
        media_content_id: str,
        *,
        title: str | None = None,
        media_content_type: str = DEFAULT_MEDIA_CONTENT_TYPE,
        mode: str = MODE_SINGLE,
        thumbnail: str | None = None,
    ) -> dict[str, Any]:
        """Create or update a tag-to-media mapping."""
        norm = normalize_uid(uid)
        safe_mode = mode if mode in VALID_MODES else MODE_SINGLE
        entry = {
            ATTR_UID: norm,
            ATTR_TITLE: (title or "").strip() or media_content_id,
            ATTR_MEDIA_CONTENT_ID: media_content_id,
            ATTR_MEDIA_CONTENT_TYPE: media_content_type or DEFAULT_MEDIA_CONTENT_TYPE,
            ATTR_MODE: safe_mode,
            ATTR_THUMBNAIL: thumbnail,
            "updated_at": datetime.now(UTC).isoformat(),
        }
        self._data["mappings"][norm] = entry
        await self._async_save_and_notify()
        return entry

    async def async_delete_tag(self, uid: str) -> bool:
        """Delete a tag mapping. Returns True if removed."""
        norm = normalize_uid(uid)
        if norm not in self._data["mappings"]:
            return False
        self._data["mappings"].pop(norm)
        await self._async_save_and_notify()
        return True

    def as_dict(self) -> dict[str, Any]:
        """Serialize store contents for WebSocket responses."""
        return {
            "mappings": dict(self._data["mappings"]),
            "last_scanned": self._data["last_scanned"],
        }
