"""Config flow for ZONT Local & UI."""

from __future__ import annotations

from math import isfinite
from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import DOMAIN, NAME


class ZontLocalConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Configure ZONT Local & UI."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        """Configure observation thresholds without changing boiler controls."""
        return ZontLocalOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        """Create the single UI host entry."""
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")

        if user_input is not None:
            return self.async_create_entry(title=NAME, data={})

        return self.async_show_form(step_id="user")


class ZontLocalOptionsFlow(config_entries.OptionsFlow):
    """Options are read for each statistics snapshot; a reload is unnecessary."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None):
        errors = {}
        if user_input is not None:
            value = user_input.get("short_cycle_seconds")
            if (type(value) in (int, float) and isfinite(value)
                    and 30 <= value <= 1800 and int(value) == value):
                return self.async_create_entry(title="", data={
                    **self.config_entry.options, "short_cycle_seconds": int(value)})
            errors["short_cycle_seconds"] = "invalid_short_cycle_seconds"

        schema = vol.Schema({
            vol.Required("short_cycle_seconds", default=self.config_entry.options.get("short_cycle_seconds", 180)):
                selector.NumberSelector(selector.NumberSelectorConfig(
                    min=30, max=1800, step=1, unit_of_measurement="s",
                    mode=selector.NumberSelectorMode.BOX)),
        })
        return self.async_show_form(step_id="init", data_schema=schema, errors=errors)
