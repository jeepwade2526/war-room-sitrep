import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const capitals = [
  { name: 'Washington DC', lat: 38.9072, lon: -77.0369, youtube: 'mG2gAWY_Guw' },
  { name: 'London', lat: 51.5074, lon: -0.1278, youtube: 'zMCea32gpmg' },
  { name: 'Paris', lat: 48.8566, lon: 2.3522, youtube: '4iUmg6eN3Yk' },
  { name: 'Kyiv', lat: 50.4501, lon: 30.5234, youtube: '2cyQPN5xQtU' },
  { name: 'Moscow', lat: 55.7558, lon: 37.6173, youtube: 'IogbrED5nmY' },
  { name: 'Ottawa', lat: 45.4215, lon: -75.6972, youtube: 'placeholder' },
  { name: 'Havana', lat: 23.1136, lon: -82.3666, youtube: 'placeholder' },
];

const jammingZones = [
  { name: 'Black Sea', lat: 44.5, lon: 34, radius: 180000, intensity: 'High' },
  { name: 'Eastern Ukraine', lat: 48.5, lon: 37.5, radius: 150000, intensity: 'High' },
  { name: 'Strait of Hormuz', lat: 26.5, lon: 56.5, radius: 120000, intensity: 'Medium' },
  { name: 'Baltic', lat: 58, lon: 22, radius: 100000, intensity: 'Medium' },
];

const sampleShips = [
  { name: 'Tanker Alpha', lat: 26.6, lon: 56.4, type: 'Tanker', region: 'Hormuz' },
  { name: 'Container Beta', lat: 12.5, lon: 43.5, type: 'Container', region: 'Red Sea' },
  { name: 'Bulk Gamma', lat: 44.2, lon: 33.8, type: 'Bulk', region: 'Black Sea' },
];

const sampleOsint = [
  { account: '@sentdefender', text: 'Military aircraft activity elevated near theater.', reliability: 'high' },
  { account: '@Osinttechnical', text: 'Airspace restrictions confirmed.', reliability: 'high' },
  { account: '@randomuser', text: 'Unverified claim circulating.', reliability: 'low' },
];

const reliabilityColor = (r: string) => {
  if (r === 'high') return '#3fb950';
  if (r === 'medium') return '#d29922';
  if (r === 'low') return '#f85149';
  return '#8b949e';
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCam, setSelectedCam] = useState(capitals[0]);
  const [prompt, setPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [pinnedAccounts, setPinnedAccounts] = useState(['@sentdefender', '@Osinttechnical', '@IntelCrab']);
  const [alertRegion, setAlertRegion] = useState('Black Sea');
  const [alertThreshold, setAlertThreshold] = useState('High');
  const [historyHours, setHistoryHours] = useState(6);

  const handleAsk = () => {
    setAiResponse(`TLDR for region:\n\nMilitary: Elevated activity, restrictions in effect.\nPolitics: Diplomatic channels active.\nGovernment: Officials monitoring, advisories issued.\n\n(Wire to Grok API for live)`);
  };

  return (
    <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', padding: '16px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>SITREP · War Room</h1>
        <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Live · YouTube Cams + New Tiles</div>
      </header>

      <div style={{ background: '#161b22', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '0.9rem', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <strong>LIVE TICKER:</strong> FAA ground stop continues · Ukraine talks ongoing · Hormuz traffic elevated · Taiwan airspace activity monitored · (RSS/X feed placeholder)
      </div>

      <nav style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['overview', 'cameras', 'ships', 'taiwan', 'jamming', 'adsb', 'split', 'ai', 'osint', 'alerts', 'history'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: activeTab === tab ? '#1f6feb' : '#161b22', color: 'white', border: 'none',
            padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem'
          }}>{tab.toUpperCase()}</button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <div>
          <h2>Overview</h2>
          <MapContainer center={[30, 20]} zoom={2} style={{ height: '420px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {capitals.map(c => <Marker key={c.name} position={[c.lat, c.lon]}><Popup>{c.name}</Popup></Marker>)}
            {sampleShips.map(s => <CircleMarker key={s.name} center={[s.lat, s.lon]} radius={6} pathOptions={{ color: 'cyan' }}><Popup>{s.name} ({s.region})</Popup></CircleMarker>)}
          </MapContainer>
        </div>
      )}

      {activeTab === 'cameras' && (
        <div>
          <h2>Live Cameras (YouTube / Public Streams)</h2>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
            {capitals.map(c => (
              <button key={c.name} onClick={() => setSelectedCam(c)} style={{ background: '#21262d', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px' }}>{c.name}</button>
            ))}
          </div>
          <div style={{ background: '#161b22', padding: '12px', borderRadius: '8px' }}>
            <h3>{selectedCam.name}</h3>
            {selectedCam.youtube !== 'placeholder' ? (
              <iframe
                width="100%" height="420"
                src={`https://www.youtube.com/embed/${selectedCam.youtube}?autoplay=1&mute=1`}
                title={selectedCam.name}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ borderRadius: '6px' }}
              />
            ) : (
              <p>No verified public YouTube live stream found for this city yet. Add embed ID when available. Public CCTV aggregators (opencam.live, earthcam, etc.) can be linked instead.</p>
            )}
            <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '8px' }}>Streams are public YouTube lives (EarthCam, LIVEPOINTS, etc.). They can go offline; update IDs as needed.</p>
          </div>
        </div>
      )}

      {activeTab === 'ships' && (
        <div>
          <h2>Ship Tracking (AIS) — Red Sea / Hormuz / Black Sea</h2>
          <MapContainer center={[25, 45]} zoom={4} style={{ height: '480px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {sampleShips.map(s => (
              <CircleMarker key={s.name} center={[s.lat, s.lon]} radius={8} pathOptions={{ color: 'cyan', fillOpacity: 0.8 }}>
                <Popup>{s.name}<br/>{s.type} · {s.region}</Popup>
              </CircleMarker>
            ))}
          </MapContainer>
          <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>Scaffold. Wire to AISStream.io WebSocket, AIS-catcher community API, or hormuz.data-tracking.net for live AIS. Focus bounding boxes on Hormuz, Red Sea, Black Sea.</p>
        </div>
      )}

      {activeTab === 'taiwan' && (
        <div>
          <h2>Taiwan / China Theater — Airspace & Naval Density</h2>
          <MapContainer center={[24.5, 121]} zoom={6} style={{ height: '480px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <Circle center={[24.5, 121]} radius={150000} pathOptions={{ color: 'yellow', fillOpacity: 0.15 }}>
              <Popup>Taiwan Strait – elevated naval / air activity zone (scaffold)</Popup>
            </Circle>
            <Marker position={[25.0, 121.5]}><Popup>Taipei area</Popup></Marker>
          </MapContainer>
          <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>Add ADS-B military filter + AIS density heat for the Strait. Overlay known air corridors and exclusion zones.</p>
        </div>
      )}

      {activeTab === 'jamming' && (
        <div>
          <h2>GPS Jamming Map</h2>
          <MapContainer center={[45, 30]} zoom={4} style={{ height: '480px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {jammingZones.map(z => (
              <Circle key={z.name} center={[z.lat, z.lon]} radius={z.radius} pathOptions={{ color: z.intensity === 'High' ? 'red' : 'orange', fillOpacity: 0.25 }}>
                <Popup>{z.name} – {z.intensity}</Popup>
              </Circle>
            ))}
          </MapContainer>
        </div>
      )}

      {activeTab === 'adsb' && (
        <div>
          <h2>Military ADS-B</h2>
          <MapContainer center={[40, 0]} zoom={2} style={{ height: '480px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <Marker position={[38.9, -77]}><Popup>Sample military track</Popup></Marker>
          </MapContainer>
          <p>Scaffold for OpenSky Network military hex / callsign filter.</p>
        </div>
      )}

      {activeTab === 'split' && (
        <div>
          <h2>Multi-Map Split View</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', height: '500px' }}>
            <div style={{ background: '#161b22', borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '6px', fontSize: '0.8rem' }}>Cameras</div>
              <iframe width="100%" height="90%" src={`https://www.youtube.com/embed/${selectedCam.youtube}?autoplay=1&mute=1`} style={{ border: 'none' }} />
            </div>
            <div style={{ background: '#161b22', borderRadius: '8px' }}>
              <div style={{ padding: '6px', fontSize: '0.8rem' }}>Jamming</div>
              <MapContainer center={[45, 30]} zoom={3} style={{ height: '90%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {jammingZones.slice(0,2).map(z => <Circle key={z.name} center={[z.lat, z.lon]} radius={z.radius} pathOptions={{ color: 'red', fillOpacity: 0.2 }} />)}
              </MapContainer>
            </div>
            <div style={{ background: '#161b22', borderRadius: '8px' }}>
              <div style={{ padding: '6px', fontSize: '0.8rem' }}>ADS-B</div>
              <MapContainer center={[40, 0]} zoom={2} style={{ height: '90%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <Marker position={[38.9, -77]} />
              </MapContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ai' && (
        <div>
          <h2>AI Regional TLDR</h2>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="What's happening in the Taiwan Strait right now?"
            style={{ width: '100%', height: '80px', background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: '6px', padding: '8px' }} />
          <button onClick={handleAsk} style={{ marginTop: '8px', background: '#238636', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>Get TLDR</button>
          {aiResponse && <pre style={{ background: '#161b22', padding: '12px', borderRadius: '6px', marginTop: '12px', whiteSpace: 'pre-wrap' }}>{aiResponse}</pre>}
        </div>
      )}

      {activeTab === 'osint' && (
        <div>
          <h2>OSINT Feeds & Reliability Badges</h2>
          <div style={{ marginBottom: '12px' }}>
            <strong>Pinned:</strong> {pinnedAccounts.join(', ')}
            <button onClick={() => setPinnedAccounts([...pinnedAccounts, '@new'])} style={{ marginLeft: '8px', background: '#21262d', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>+ Pin</button>
          </div>
          {sampleOsint.map((p, i) => (
            <div key={i} style={{ background: '#161b22', padding: '10px', borderRadius: '6px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ background: reliabilityColor(p.reliability), color: 'black', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>{p.reliability.toUpperCase()}</span>
              <div><strong>{p.account}</strong> — {p.text}</div>
            </div>
          ))}
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Wire to X API or embeds for live pinned timelines. Reliability can be manual or scored from source history.</p>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div>
          <h2>Alert Rules</h2>
          <label>Region: <select value={alertRegion} onChange={e => setAlertRegion(e.target.value)} style={{ background: '#0d1117', color: 'white', border: '1px solid #30363d', padding: '4px' }}>
            {jammingZones.map(z => <option key={z.name}>{z.name}</option>)}
          </select></label>
          <label style={{ marginLeft: '12px' }}>Intensity ≥ <select value={alertThreshold} onChange={e => setAlertThreshold(e.target.value)} style={{ background: '#0d1117', color: 'white', border: '1px solid #30363d', padding: '4px' }}>
            <option>High</option><option>Medium</option>
          </select></label>
          <p style={{ marginTop: '12px' }}>Rule: Ping me if GPS jamming intensity ≥ {alertThreshold} in {alertRegion}.</p>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>In production: poll jamming data source and trigger browser notification, email, or Grok bot message.</p>
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          <h2>Historical Playback (last 6–24h)</h2>
          <label>Hours back: <input type="range" min={6} max={24} value={historyHours} onChange={e => setHistoryHours(Number(e.target.value))} /> {historyHours}h</label>
          <MapContainer center={[45, 30]} zoom={4} style={{ height: '420px', borderRadius: '8px', marginTop: '12px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {jammingZones.map(z => <Circle key={z.name} center={[z.lat, z.lon]} radius={z.radius * (historyHours / 12)} pathOptions={{ color: 'purple', fillOpacity: 0.2 }} />)}
          </MapContainer>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Scaffold. Historical ADS-B / AIS / jamming requires stored tracks or paid APIs with time-range queries.</p>
        </div>
      )}
    </div>
  );
}
