# TonuinoHA

A Home Assistant custom integration that brings a **TonUINO / Toniebox-like** NFC music box experience to Home Assistant using ESPHome and any `media_player` entity.

![alt text](docs/tonuinoha-card-01.png)
![alt text](docs/tonuinoha-card-02.png)

## Features

- **Multi-Box Support:** Use multiple NFC music boxes at the same time — each ESPHome event specifies which `media_player` should play the mapped media.
- **Persistent Storage:** All NFC tag mappings and the last scanned tag are stored safely in Home Assistant.
- **Playback Modes:**
  - **Single:** Play a single audio file or radio stream.
  - **Random:** Assign a folder and play a random track on each scan (avoids repeating the previous track per box and tag).
  - **Album:** Assign a folder and play all tracks in alphabetical order automatically.
- **Media Source Support:** Browse and recursively search all configured Home Assistant Media Sources (local MP3/FLAC/WAV/OGG/M4A files, Radio Browser streams, TTS, etc.).
- **Bundled Lovelace Card:**
  - Automatically available after installing the integration — no manual resource setup needed.
  - Real-time updates when tags are scanned or edited.
  - Add tags either from the last scanned tag or manually via the `+` button.
  - Multi-language (`en` default, `de` included) with automatic language detection and optional per-card override.
  - Visual card editor included.
- **Sensors:**
  - `sensor.tonuinoha_last_nfc_uid` — Last scanned NFC UID with music box and mapping attributes.
  - `sensor.tonuinoha_mapped_tags` — Total number of stored NFC tag mappings.
- **Services:**
  - `tonuinoha.bind_tag` (`uid`, `media_content_id`, optional `title`, `media_content_type`, `mode`, `thumbnail`)
  - `tonuinoha.unbind_tag` (`uid`)
  - `tonuinoha.play_tag` (`uid`, optional `media_player`)
  - `tonuinoha.stop` (optional `media_player`) — also cancels any active Album queue.

## Installation (HACS)

1. Add this repository to HACS/Marketplace as a **Custom Repository** (category: **Integration**).
2. Install **TonuinoHA** and restart Home Assistant.
3. Go to **Settings → Devices & Services → Add Integration**, search for **TonuinoHA**, and complete the setup.
   - You can optionally configure a **Default Media Player** as a fallback for events that do not include a `media_player` field.

## ESPHome Event Format

Each music box sends an `esphome.tonuinoha_tag_scanned` event (configurable in the integration options) when an NFC tag is scanned:

```yaml
on_tag:
  - homeassistant.event:
      event: esphome.tonuinoha_tag_scanned
      data:
        uid: !lambda 'return x;'
        media_player: "media_player.musicbox_kids_room"
        device_name: "${name}"
        friendly_name: "${friendly_name}"
```

A minimal ESPHome example configuration is available in [`esphome/tonuinoha-esp32s3-example.yaml`](esphome/tonuinoha-esp32s3-example.yaml).

## Using the Lovelace Card

The card is automatically registered when the integration loads and can be added via the dashboard UI as **TonuinoHA Card**, or in YAML:

```yaml
type: custom:tonuinoha-card
title: TonuinoHA
media_player: media_player.musicbox_kids_room # optional default/preview player
language: en # optional (auto-detected if omitted; supported: en, de)
```

## Credits

TonuinoHA is inspired by the original **[TonUINO](https://www.voss.earth/tonuino/)** project (based on Arduino Nano, DFPlayer Mini, and NFC tags). Thank you to the TonUINO community for the great idea!
