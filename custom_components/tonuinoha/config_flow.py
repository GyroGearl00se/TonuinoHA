"""Config flow for TonuinoHA."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import selector

from .const import (
    CONF_DEFAULT_MEDIA_PLAYER,
    CONF_EVENT_TYPE,
    DEFAULT_EVENT_TYPE,
    DOMAIN,
)


def _build_schema(
    event_type: str = DEFAULT_EVENT_TYPE,
    default_media_player: str | None = None,
) -> vol.Schema:
    """Build the config/options schema."""
    fields: dict[Any, Any] = {
        vol.Required(CONF_EVENT_TYPE, default=event_type): selector.TextSelector(),
    }
    if default_media_player:
        fields[
            vol.Optional(CONF_DEFAULT_MEDIA_PLAYER, default=default_media_player)
        ] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain="media_player")
        )
    else:
        fields[vol.Optional(CONF_DEFAULT_MEDIA_PLAYER)] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain="media_player")
        )
    return vol.Schema(fields)


class TonuinoHAConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for TonuinoHA."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Handle the initial step."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()

        if user_input is not None:
            return self.async_create_entry(
                title="TonuinoHA",
                data=user_input,
            )

        return self.async_show_form(
            step_id="user",
            data_schema=_build_schema(),
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> TonuinoHAOptionsFlow:
        """Return the options flow."""
        return TonuinoHAOptionsFlow()


class TonuinoHAOptionsFlow(config_entries.OptionsFlow):
    """Handle options flow for TonuinoHA."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Manage the options."""
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        current_event = self.config_entry.options.get(
            CONF_EVENT_TYPE,
            self.config_entry.data.get(CONF_EVENT_TYPE, DEFAULT_EVENT_TYPE),
        )
        current_player = self.config_entry.options.get(
            CONF_DEFAULT_MEDIA_PLAYER,
            self.config_entry.data.get(CONF_DEFAULT_MEDIA_PLAYER),
        )

        return self.async_show_form(
            step_id="init",
            data_schema=_build_schema(current_event, current_player),
        )
