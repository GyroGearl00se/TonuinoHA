"""Playback manager for Single, Random, and Album modes."""

from __future__ import annotations

import logging
import random
from typing import Any

from homeassistant.components.media_player import BrowseMedia
from homeassistant.components.media_source import async_browse_media
from homeassistant.core import Context, Event, HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event

from .const import (
    ATTR_MEDIA_CONTENT_ID,
    ATTR_MEDIA_CONTENT_TYPE,
    ATTR_MODE,
    ATTR_UID,
    DEFAULT_MEDIA_CONTENT_TYPE,
    MODE_ALBUM,
    MODE_RANDOM,
    MODE_SINGLE,
)

_LOGGER = logging.getLogger(__name__)

MAX_FOLDER_DEPTH = 3
MAX_COLLECTED_ITEMS = 200


class TonuinoHAPlaybackManager:
    """Resolve and play Single, Random, and Album NFC mappings."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the playback manager."""
        self.hass = hass
        self._last_random: dict[tuple[str, str], str] = {}
        self._queues: dict[str, list[dict[str, str]]] = {}
        self._queue_contexts: dict[str, Context | None] = {}
        self._queue_unsubs: dict[str, Any] = {}
        self._advancing: set[str] = set()

    def async_cancel_queue(self, media_player: str) -> None:
        """Cancel any active album queue and listener for a media_player."""
        self._queues.pop(media_player, None)
        self._queue_contexts.pop(media_player, None)
        self._advancing.discard(media_player)
        unsub = self._queue_unsubs.pop(media_player, None)
        if unsub:
            unsub()

    def async_shutdown(self) -> None:
        """Cancel all active queue listeners."""
        for player in list(self._queue_unsubs):
            self.async_cancel_queue(player)

    async def async_collect_playable(
        self,
        media_content_id: str,
        *,
        _depth: int = 0,
        _results: list[dict[str, str]] | None = None,
    ) -> list[dict[str, str]]:
        """Collect playable items from a media_source folder."""
        results = _results if _results is not None else []
        if len(results) >= MAX_COLLECTED_ITEMS or _depth > MAX_FOLDER_DEPTH:
            return results

        try:
            node: BrowseMedia = await async_browse_media(self.hass, media_content_id)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning(
                "TonuinoHA: Failed to browse folder '%s': %s",
                media_content_id,
                err,
            )
            return results

        children = getattr(node, "children", None) or []
        subfolders: list[str] = []

        for child in children:
            if len(results) >= MAX_COLLECTED_ITEMS:
                break
            child_id = getattr(child, "media_content_id", None)
            if not child_id:
                continue
            if getattr(child, "can_play", False):
                results.append(
                    {
                        ATTR_MEDIA_CONTENT_ID: child_id,
                        ATTR_MEDIA_CONTENT_TYPE: getattr(
                            child, "media_content_type", None
                        )
                        or DEFAULT_MEDIA_CONTENT_TYPE,
                        "title": getattr(child, "title", None) or child_id,
                    }
                )
            elif getattr(child, "can_expand", False):
                subfolders.append(child_id)

        for folder_id in subfolders:
            if len(results) >= MAX_COLLECTED_ITEMS:
                break
            await self.async_collect_playable(
                folder_id, _depth=_depth + 1, _results=results
            )

        return results

    async def _async_call_play(
        self,
        media_player: str,
        media_content_id: str,
        media_content_type: str = DEFAULT_MEDIA_CONTENT_TYPE,
        *,
        context: Context | None = None,
    ) -> None:
        """Send media_player.play_media service call."""
        await self.hass.services.async_call(
            "media_player",
            "play_media",
            {
                "entity_id": media_player,
                ATTR_MEDIA_CONTENT_ID: media_content_id,
                ATTR_MEDIA_CONTENT_TYPE: media_content_type
                or DEFAULT_MEDIA_CONTENT_TYPE,
            },
            blocking=False,
            context=context,
        )

    def _ensure_queue_listener(self, media_player: str) -> None:
        """Listen for playing -> idle transitions to advance album queue."""
        if media_player in self._queue_unsubs:
            return

        @callback
        def _on_state_change(event: Event) -> None:
            new_state = event.data.get("new_state")
            old_state = event.data.get("old_state")
            if not new_state or not old_state:
                return
            if media_player in self._advancing:
                return
            if (
                old_state.state in ("playing", "buffering")
                and new_state.state == "idle"
            ):
                queue = self._queues.get(media_player)
                if not queue:
                    self.async_cancel_queue(media_player)
                    return
                context = self._queue_contexts.get(media_player)
                next_item = queue.pop(0)
                if not queue:
                    self.async_cancel_queue(media_player)
                self._advancing.add(media_player)
                self.hass.async_create_task(
                    self._async_advance(media_player, next_item, context)
                )

        self._queue_unsubs[media_player] = async_track_state_change_event(
            self.hass, [media_player], _on_state_change
        )

    async def _async_advance(
        self,
        media_player: str,
        item: dict[str, str],
        context: Context | None,
    ) -> None:
        """Play the next track from an active album queue."""
        try:
            _LOGGER.debug(
                "TonuinoHA: Advancing album queue on %s to '%s'",
                media_player,
                item.get("title") or item[ATTR_MEDIA_CONTENT_ID],
            )
            await self._async_call_play(
                media_player,
                item[ATTR_MEDIA_CONTENT_ID],
                item.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
                context=context,
            )
        finally:
            self._advancing.discard(media_player)

    async def async_play(
        self,
        media_player: str | None,
        media_content_id: str,
        media_content_type: str = DEFAULT_MEDIA_CONTENT_TYPE,
        *,
        mode: str = MODE_SINGLE,
        uid: str = "",
        context: Context | None = None,
    ) -> bool:
        """Play a media item or folder according to the selected mode."""
        if not media_player:
            _LOGGER.warning(
                "TonuinoHA: Cannot play '%s' because no media_player entity was provided or configured",
                media_content_id,
            )
            return False

        # Cancel any previous album queue before starting new playback
        self.async_cancel_queue(media_player)

        if mode == MODE_RANDOM:
            items = await self.async_collect_playable(media_content_id)
            if not items:
                _LOGGER.warning(
                    "TonuinoHA: No playable items found in folder '%s' for random mode",
                    media_content_id,
                )
                return False
            key = (media_player, uid or media_content_id)
            last_id = self._last_random.get(key)
            candidates = (
                [it for it in items if it[ATTR_MEDIA_CONTENT_ID] != last_id]
                if len(items) > 1 and last_id
                else items
            )
            chosen = random.choice(candidates)
            self._last_random[key] = chosen[ATTR_MEDIA_CONTENT_ID]
            _LOGGER.info(
                "TonuinoHA: Random pick on %s -> '%s' (%d candidates)",
                media_player,
                chosen.get("title") or chosen[ATTR_MEDIA_CONTENT_ID],
                len(items),
            )
            await self._async_call_play(
                media_player,
                chosen[ATTR_MEDIA_CONTENT_ID],
                chosen.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
                context=context,
            )
            return True

        if mode == MODE_ALBUM:
            items = await self.async_collect_playable(media_content_id)
            if not items:
                _LOGGER.warning(
                    "TonuinoHA: No playable items found in folder '%s' for album mode",
                    media_content_id,
                )
                return False
            items.sort(
                key=lambda it: (
                    (it.get("title") or "").lower(),
                    it[ATTR_MEDIA_CONTENT_ID].lower(),
                )
            )
            first = items.pop(0)
            if items:
                self._queues[media_player] = items
                self._queue_contexts[media_player] = context
                self._ensure_queue_listener(media_player)
            _LOGGER.info(
                "TonuinoHA: Album start on %s -> '%s' (%d more queued)",
                media_player,
                first.get("title") or first[ATTR_MEDIA_CONTENT_ID],
                len(items),
            )
            await self._async_call_play(
                media_player,
                first[ATTR_MEDIA_CONTENT_ID],
                first.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
                context=context,
            )
            return True

        # Default: MODE_SINGLE
        _LOGGER.debug(
            "TonuinoHA: Playing single '%s' (%s) on %s",
            media_content_id,
            media_content_type,
            media_player,
        )
        await self._async_call_play(
            media_player,
            media_content_id,
            media_content_type,
            context=context,
        )
        return True

    async def async_play_mapping(
        self,
        media_player: str | None,
        mapping: dict[str, Any],
        *,
        context: Context | None = None,
    ) -> bool:
        """Play a stored tag mapping dict."""
        return await self.async_play(
            media_player,
            mapping[ATTR_MEDIA_CONTENT_ID],
            mapping.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
            mode=mapping.get(ATTR_MODE, MODE_SINGLE),
            uid=mapping.get(ATTR_UID, ""),
            context=context,
        )
