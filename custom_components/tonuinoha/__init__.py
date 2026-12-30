"""The TonuinoHA integration."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import Context, Event, HomeAssistant, ServiceCall, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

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
    CONF_DEFAULT_MEDIA_PLAYER,
    CONF_EVENT_TYPE,
    DEFAULT_EVENT_TYPE,
    DEFAULT_MEDIA_CONTENT_TYPE,
    DOMAIN,
    FRONTEND_SCRIPT_PATH,
    FRONTEND_SCRIPT_URL,
    MODE_SINGLE,
    SERVICE_BIND_TAG,
    SERVICE_PLAY_TAG,
    SERVICE_STOP,
    SERVICE_UNBIND_TAG,
    VALID_MODES,
)
from .playback import TonuinoHAPlaybackManager
from .store import TonuinoHAStore
from .websocket import async_register_websocket_commands

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SENSOR]
CARD_VERSION = "1.0.0"

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

BIND_TAG_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_UID): cv.string,
        vol.Required(ATTR_MEDIA_CONTENT_ID): cv.string,
        vol.Optional(ATTR_TITLE): cv.string,
        vol.Optional(
            ATTR_MEDIA_CONTENT_TYPE, default=DEFAULT_MEDIA_CONTENT_TYPE
        ): cv.string,
        vol.Optional(ATTR_MODE, default=MODE_SINGLE): vol.In(VALID_MODES),
        vol.Optional(ATTR_THUMBNAIL): vol.Any(cv.string, None),
    }
)

UNBIND_TAG_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_UID): cv.string,
    }
)

PLAY_TAG_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_UID): cv.string,
        vol.Optional(ATTR_MEDIA_PLAYER): cv.entity_id,
    }
)

STOP_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_MEDIA_PLAYER): cv.entity_id,
    }
)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up TonuinoHA static frontend resources."""
    hass.data.setdefault(DOMAIN, {})

    if not hass.data[DOMAIN].get("static_registered"):
        card_file = Path(__file__).parent / FRONTEND_SCRIPT_PATH
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(
                    FRONTEND_SCRIPT_URL,
                    str(card_file),
                    cache_headers=False,
                )
            ]
        )
        add_extra_js_url(hass, f"{FRONTEND_SCRIPT_URL}?v={CARD_VERSION}")
        hass.data[DOMAIN]["static_registered"] = True

    if not hass.data[DOMAIN].get("ws_registered"):
        async_register_websocket_commands(hass)
        hass.data[DOMAIN]["ws_registered"] = True

    return True


async def _async_play_on_player(
    hass: HomeAssistant,
    media_player: str | None,
    media_content_id: str,
    media_content_type: str = DEFAULT_MEDIA_CONTENT_TYPE,
    *,
    context: Context | None = None,
) -> bool:
    """Call media_player.play_media on the given player."""
    if not media_player:
        _LOGGER.warning(
            "TonuinoHA: Cannot play '%s' because no media_player entity was provided or configured",
            media_content_id,
        )
        return False

    _LOGGER.debug(
        "TonuinoHA: Playing '%s' (%s) on %s",
        media_content_id,
        media_content_type,
        media_player,
    )
    await hass.services.async_call(
        "media_player",
        "play_media",
        {
            "entity_id": media_player,
            ATTR_MEDIA_CONTENT_ID: media_content_id,
            ATTR_MEDIA_CONTENT_TYPE: media_content_type or DEFAULT_MEDIA_CONTENT_TYPE,
        },
        blocking=False,
        context=context,
    )
    return True


def _resolve_target_player(
    hass: HomeAssistant, event_data: dict[str, Any]
) -> str | None:
    """Resolve which media_player should handle a scanned tag event."""
    for key in (ATTR_MEDIA_PLAYER, "entity_id", "media_player_entity"):
        val = event_data.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()

    return hass.data[DOMAIN].get(CONF_DEFAULT_MEDIA_PLAYER)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up TonuinoHA from a config entry."""
    store = TonuinoHAStore(hass)
    await store.async_load()
    playback = TonuinoHAPlaybackManager(hass)

    event_type = entry.options.get(
        CONF_EVENT_TYPE, entry.data.get(CONF_EVENT_TYPE, DEFAULT_EVENT_TYPE)
    )
    default_player = entry.options.get(
        CONF_DEFAULT_MEDIA_PLAYER, entry.data.get(CONF_DEFAULT_MEDIA_PLAYER)
    )

    domain_data = hass.data.setdefault(DOMAIN, {})
    domain_data["store"] = store
    domain_data["playback"] = playback
    domain_data[CONF_EVENT_TYPE] = event_type
    domain_data[CONF_DEFAULT_MEDIA_PLAYER] = default_player

    @callback
    def _handle_tag_event(event: Event) -> None:
        """Handle incoming NFC tag scan events from ESPHome."""
        hass.async_create_task(_async_process_tag_event(event))

    async def _async_process_tag_event(event: Event) -> None:
        raw_uid = event.data.get(ATTR_UID)
        if not raw_uid or not str(raw_uid).strip():
            _LOGGER.warning(
                "TonuinoHA: Received event '%s' without a valid 'uid': %s",
                event.event_type,
                event.data,
            )
            return

        uid = str(raw_uid).strip()
        target_player = _resolve_target_player(hass, event.data)
        device_name = event.data.get(ATTR_DEVICE_NAME)
        friendly_name = event.data.get(ATTR_FRIENDLY_NAME)

        _LOGGER.info(
            "TonuinoHA: Tag scanned uid=%s box=%s media_player=%s",
            uid,
            friendly_name or device_name or "unknown",
            target_player,
        )

        await store.async_set_last_scanned(
            uid,
            media_player=target_player,
            device_name=device_name,
            friendly_name=friendly_name,
        )

        mapping = store.get_mapping(uid)
        if not mapping:
            _LOGGER.debug("TonuinoHA: Tag '%s' is not yet mapped to any media", uid)
            return

        await playback.async_play_mapping(
            target_player, mapping, context=event.context
        )

    unsub_event = hass.bus.async_listen(event_type, _handle_tag_event)
    domain_data["unsub_event"] = unsub_event

    # Register services
    async def _svc_bind_tag(call: ServiceCall) -> None:
        await store.async_bind_tag(
            call.data[ATTR_UID],
            call.data[ATTR_MEDIA_CONTENT_ID],
            title=call.data.get(ATTR_TITLE),
            media_content_type=call.data.get(
                ATTR_MEDIA_CONTENT_TYPE, DEFAULT_MEDIA_CONTENT_TYPE
            ),
            mode=call.data.get(ATTR_MODE, MODE_SINGLE),
            thumbnail=call.data.get(ATTR_THUMBNAIL),
        )

    async def _svc_unbind_tag(call: ServiceCall) -> None:
        await store.async_delete_tag(call.data[ATTR_UID])

    async def _svc_play_tag(call: ServiceCall) -> None:
        uid = call.data[ATTR_UID]
        mapping = store.get_mapping(uid)
        if not mapping:
            _LOGGER.warning("TonuinoHA: No mapping found for tag '%s'", uid)
            return
        target = (
            call.data.get(ATTR_MEDIA_PLAYER)
            or (store.last_scanned or {}).get(ATTR_MEDIA_PLAYER)
            or domain_data.get(CONF_DEFAULT_MEDIA_PLAYER)
        )
        await playback.async_play_mapping(target, mapping, context=call.context)

    async def _svc_stop(call: ServiceCall) -> None:
        target = (
            call.data.get(ATTR_MEDIA_PLAYER)
            or (store.last_scanned or {}).get(ATTR_MEDIA_PLAYER)
            or domain_data.get(CONF_DEFAULT_MEDIA_PLAYER)
        )
        if not target:
            _LOGGER.warning("TonuinoHA: No media_player specified for stop service")
            return
        playback.async_cancel_queue(target)
        await hass.services.async_call(
            "media_player",
            "media_stop",
            {"entity_id": target},
            blocking=False,
            context=call.context,
        )

    hass.services.async_register(
        DOMAIN, SERVICE_BIND_TAG, _svc_bind_tag, schema=BIND_TAG_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_UNBIND_TAG, _svc_unbind_tag, schema=UNBIND_TAG_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_PLAY_TAG, _svc_play_tag, schema=PLAY_TAG_SCHEMA
    )
    hass.services.async_register(
        DOMAIN, SERVICE_STOP, _svc_stop, schema=STOP_SCHEMA
    )

    entry.async_on_unload(entry.add_update_listener(_async_options_updated))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload entry when options change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        domain_data = hass.data.get(DOMAIN, {})
        playback: TonuinoHAPlaybackManager | None = domain_data.pop("playback", None)
        if playback:
            playback.async_shutdown()
        unsub = domain_data.pop("unsub_event", None)
        if unsub:
            unsub()
        for service in (
            SERVICE_BIND_TAG,
            SERVICE_UNBIND_TAG,
            SERVICE_PLAY_TAG,
            SERVICE_STOP,
        ):
            hass.services.async_remove(DOMAIN, service)
    return unload_ok
