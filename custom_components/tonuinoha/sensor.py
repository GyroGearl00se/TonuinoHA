"""Sensors for TonuinoHA."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    ATTR_DEVICE_NAME,
    ATTR_FRIENDLY_NAME,
    ATTR_MEDIA_CONTENT_ID,
    ATTR_MEDIA_PLAYER,
    ATTR_TITLE,
    ATTR_UID,
    DOMAIN,
    SIGNAL_STATE_UPDATED,
)
from .store import TonuinoHAStore


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up TonuinoHA sensors from a config entry."""
    store: TonuinoHAStore = hass.data[DOMAIN]["store"]
    async_add_entities(
        [
            TonuinoHALastUidSensor(store, entry),
            TonuinoHAMappingCountSensor(store, entry),
        ]
    )


class _TonuinoHABaseSensor(SensorEntity):
    """Base class for TonuinoHA sensors."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, store: TonuinoHAStore, entry: ConfigEntry) -> None:
        """Initialize the sensor."""
        self._store = store
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="TonuinoHA",
            manufacturer="TonuinoHA",
            model="NFC Music Box Controller",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        """Register dispatcher listener."""
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_STATE_UPDATED, self._handle_update
            )
        )

    @callback
    def _handle_update(self) -> None:
        """Handle store updates."""
        self.async_write_ha_state()


class TonuinoHALastUidSensor(_TonuinoHABaseSensor):
    """Sensor representing the most recently scanned NFC tag UID."""

    _attr_translation_key = "last_uid"
    _attr_name = "Last NFC UID"
    _attr_icon = "mdi:nfc-variant"

    def __init__(self, store: TonuinoHAStore, entry: ConfigEntry) -> None:
        """Initialize last UID sensor."""
        super().__init__(store, entry)
        self._attr_unique_id = f"{entry.entry_id}_last_uid"

    @property
    def native_value(self) -> str | None:
        """Return the last scanned UID."""
        last = self._store.last_scanned
        return last.get(ATTR_UID) if last else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return metadata about the last scan and its mapping."""
        last = self._store.last_scanned
        if not last:
            return {}
        uid = last.get(ATTR_UID, "")
        mapping = self._store.get_mapping(uid) if uid else None
        return {
            ATTR_MEDIA_PLAYER: last.get(ATTR_MEDIA_PLAYER),
            ATTR_DEVICE_NAME: last.get(ATTR_DEVICE_NAME),
            ATTR_FRIENDLY_NAME: last.get(ATTR_FRIENDLY_NAME),
            "timestamp": last.get("timestamp"),
            "mapped": mapping is not None,
            "mapped_title": mapping.get(ATTR_TITLE) if mapping else None,
            "mapped_media_content_id": (
                mapping.get(ATTR_MEDIA_CONTENT_ID) if mapping else None
            ),
        }


class TonuinoHAMappingCountSensor(_TonuinoHABaseSensor):
    """Sensor representing the total number of mapped NFC tags."""

    _attr_translation_key = "mapping_count"
    _attr_name = "Mapped Tags"
    _attr_icon = "mdi:music-box-multiple"

    def __init__(self, store: TonuinoHAStore, entry: ConfigEntry) -> None:
        """Initialize mapping count sensor."""
        super().__init__(store, entry)
        self._attr_unique_id = f"{entry.entry_id}_mapping_count"

    @property
    def native_value(self) -> int:
        """Return the number of stored mappings."""
        return len(self._store.mappings)
