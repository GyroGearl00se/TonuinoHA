"""WebSocket API for TonuinoHA Lovelace card."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import (
    ATTR_MEDIA_CONTENT_ID,
    ATTR_MEDIA_CONTENT_TYPE,
    ATTR_MEDIA_PLAYER,
    ATTR_MODE,
    ATTR_THUMBNAIL,
    ATTR_TITLE,
    ATTR_UID,
    CONF_DEFAULT_MEDIA_PLAYER,
    CONF_EVENT_TYPE,
    DEFAULT_EVENT_TYPE,
    DEFAULT_MEDIA_CONTENT_TYPE,
    DOMAIN,
    MODE_SINGLE,
    SIGNAL_STATE_UPDATED,
    VALID_MODES,
)
from .playback import TonuinoHAPlaybackManager
from .store import TonuinoHAStore


def _build_payload(hass: HomeAssistant) -> dict[str, Any]:
    """Build current state payload for the frontend card."""
    data = hass.data[DOMAIN]
    store: TonuinoHAStore = data["store"]
    payload = store.as_dict()
    payload[CONF_DEFAULT_MEDIA_PLAYER] = data.get(CONF_DEFAULT_MEDIA_PLAYER)
    payload[CONF_EVENT_TYPE] = data.get(CONF_EVENT_TYPE, DEFAULT_EVENT_TYPE)
    return payload


def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register all WebSocket commands for TonuinoHA."""
    websocket_api.async_register_command(hass, ws_get_data)
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_bind_tag)
    websocket_api.async_register_command(hass, ws_delete_tag)
    websocket_api.async_register_command(hass, ws_play_media)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/get_data"})
@websocket_api.async_response
async def ws_get_data(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return all mappings, last scanned tag, and configuration."""
    connection.send_result(msg["id"], _build_payload(hass))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@websocket_api.async_response
async def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Subscribe to real-time TonuinoHA updates."""

    @callback
    def _send_update() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], _build_payload(hass))
        )

    unsub = async_dispatcher_connect(hass, SIGNAL_STATE_UPDATED, _send_update)
    connection.subscriptions[msg["id"]] = unsub
    connection.send_result(msg["id"], _build_payload(hass))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/bind_tag",
        vol.Required(ATTR_UID): str,
        vol.Required(ATTR_MEDIA_CONTENT_ID): str,
        vol.Optional(ATTR_TITLE): vol.Any(str, None),
        vol.Optional(ATTR_MEDIA_CONTENT_TYPE, default=DEFAULT_MEDIA_CONTENT_TYPE): str,
        vol.Optional(ATTR_MODE, default=MODE_SINGLE): vol.In(VALID_MODES),
        vol.Optional(ATTR_THUMBNAIL): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_bind_tag(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Create or update an NFC tag mapping."""
    store: TonuinoHAStore = hass.data[DOMAIN]["store"]
    entry = await store.async_bind_tag(
        msg[ATTR_UID],
        msg[ATTR_MEDIA_CONTENT_ID],
        title=msg.get(ATTR_TITLE),
        media_content_type=msg.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
        mode=msg.get(ATTR_MODE, MODE_SINGLE),
        thumbnail=msg.get(ATTR_THUMBNAIL),
    )
    connection.send_result(msg["id"], entry)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/delete_tag",
        vol.Required(ATTR_UID): str,
    }
)
@websocket_api.async_response
async def ws_delete_tag(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Delete an NFC tag mapping."""
    store: TonuinoHAStore = hass.data[DOMAIN]["store"]
    removed = await store.async_delete_tag(msg[ATTR_UID])
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/play_media",
        vol.Required(ATTR_MEDIA_CONTENT_ID): str,
        vol.Optional(ATTR_MEDIA_CONTENT_TYPE, default=DEFAULT_MEDIA_CONTENT_TYPE): str,
        vol.Optional(ATTR_MODE, default=MODE_SINGLE): vol.In(VALID_MODES),
        vol.Optional(ATTR_UID, default=""): str,
        vol.Optional(ATTR_MEDIA_PLAYER): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_play_media(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Play a media item or folder on a target media_player."""
    data = hass.data[DOMAIN]
    store: TonuinoHAStore = data["store"]
    playback: TonuinoHAPlaybackManager = data["playback"]
    target = (
        msg.get(ATTR_MEDIA_PLAYER)
        or (store.last_scanned or {}).get(ATTR_MEDIA_PLAYER)
        or data.get(CONF_DEFAULT_MEDIA_PLAYER)
    )
    if not target:
        connection.send_error(
            msg["id"],
            "no_media_player",
            "No target media_player specified or configured.",
        )
        return

    ok = await playback.async_play(
        target,
        msg[ATTR_MEDIA_CONTENT_ID],
        msg.get(ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE),
        mode=msg.get(ATTR_MODE, MODE_SINGLE),
        uid=msg.get(ATTR_UID, ""),
        context=connection.context(msg),
    )
    if not ok:
        connection.send_error(
            msg["id"],
            "play_failed",
            "No playable media found for the selected item or folder.",
        )
        return
    connection.send_result(msg["id"], {"entity_id": target})
