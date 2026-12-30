"""Constants for the TonuinoHA integration."""

DOMAIN = "tonuinoha"

STORAGE_KEY = f"{DOMAIN}.data"
STORAGE_VERSION = 1

DEFAULT_EVENT_TYPE = "esphome.tonuinoha_tag_scanned"
CONF_EVENT_TYPE = "event_type"
CONF_DEFAULT_MEDIA_PLAYER = "default_media_player"

SERVICE_BIND_TAG = "bind_tag"
SERVICE_UNBIND_TAG = "unbind_tag"
SERVICE_PLAY_TAG = "play_tag"
SERVICE_STOP = "stop"

ATTR_UID = "uid"
ATTR_MEDIA_CONTENT_ID = "media_content_id"
ATTR_MEDIA_CONTENT_TYPE = "media_content_type"
ATTR_TITLE = "title"
ATTR_THUMBNAIL = "thumbnail"
ATTR_MEDIA_PLAYER = "media_player"
ATTR_DEVICE_NAME = "device_name"
ATTR_FRIENDLY_NAME = "friendly_name"
ATTR_MODE = "mode"

MODE_SINGLE = "single"
MODE_RANDOM = "random"
MODE_ALBUM = "album"
VALID_MODES = (MODE_SINGLE, MODE_RANDOM, MODE_ALBUM)

DEFAULT_MEDIA_CONTENT_TYPE = "music"

FRONTEND_SCRIPT_URL = f"/{DOMAIN}/tonuinoha-card.js"
FRONTEND_SCRIPT_PATH = "www/tonuinoha-card.js"

SIGNAL_STATE_UPDATED = f"{DOMAIN}_state_updated"
