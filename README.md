# War Room SITREP Dashboard

Live geopolitical / military situation room.

## Features
- Live YouTube / public stream cameras for capitals (DC, London, Paris, Kyiv, Moscow, etc.)
- Ship tracking tile (AIS scaffold focused on Red Sea / Hormuz / Black Sea)
- Taiwan / China theater with airspace & naval density scaffold
- Live news ticker (placeholder for RSS / X trending)
- Source reliability badges (high / medium / low / unverified) on OSINT posts
- Multi-map split view (cameras + jamming + ADS-B)
- Alert rules (e.g. GPS jamming intensity threshold by region)
- Historical playback scaffold (6–24h)

## Data notes
- Cameras: public YouTube live embeds (EarthCam, LIVEPOINTS, etc.). Update video IDs as streams change.
- Ships: scaffold — wire AISStream.io, AIS-catcher, or similar.
- ADS-B: scaffold for OpenSky military filter.
- Jamming / history / alerts: ready for live data sources.

## Deploy
Import the GitHub repo into Vercel for a live URL.
