import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const capitals = [
  { name: 'Washington DC', lat: 38.9072, lon: -77.0369, cam: 'https://www.earthcam.com/usa/washington/capitol/' },
  { name: 'London', lat: 51.5074, lon: -0.1278, cam: 'https://www.earthcam.com/world/england/london/' },
  { name: 'Paris', lat: 48.8566, lon: 2.3522, cam: 'https://www.earthcam.com/world/france/paris/' },
  { name: 'Kyiv', lat: 50.4501, lon: 30.5234, cam: 'https://www.webcamtaxi.com/en/ukraine/kyiv/' },
  { name: 'Moscow', lat: 55.7558, lon: 37.6173, cam: 'https://www.webcamtaxi.com/en/russia/moscow/' },
  { name: 'Ottawa', lat: 45.4215, lon: -75.6972, cam: 'https://www.earthcam.com/world/canada/ottawa/' },
  { name: 'Havana', lat: 23.1136, lon: -82.3666, cam: 'https://www.webcamtaxi.com/en/cuba/havana/' },
];

const jammingZones = [
  { name: 'Black Sea', lat: 44.5, lon: 34, radius: 180000, intensity: 'High' },
  { name: 'Eastern Ukraine', lat: 48.5, lon: 37.5, radius: 150000, intensity: 'High' },
  { name: 'Strait of Hormuz', lat: 26.5, lon: 56.5, radius: 120000, intensity: 'Medium' },
  { name: 'Baltic', lat: 58, lon: 22, radius: 100000, intensity: 'Medium' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCam, setSelectedCam] = useState(capitals[0]);
  const [prompt, setPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [pinnedAccounts, setPinnedAccounts] = useState(['@sentdefender', '@Osinttechnical', '@IntelCrab']);

  const handleAsk = () => {
    setAiResponse(`TLDR for selected region:\n\nMilitary: Elevated activity, airspace restrictions in effect.\nPolitics: Diplomatic channels active, statements expected.\nGovernment: Officials monitoring situation, public advisories issued.\n\n(Full AI integration requires API key / backend proxy)`);
  };

  return (
    <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', padding: '16px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>SITREP · War Room</h1>
        <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>Live · Rebuilt</div>
      </header>

      <nav style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['overview', 'cameras', 'jamming', 'adsb', 'ai', 'osint'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: activeTab === tab ? '#1f6feb' : '#161b22',
              color: 'white',
              border: 'none',
              padding: '8px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <div>
          <h2>Overview</h2>
          <p>Select a tab for Cameras, GPS Jamming, Military ADS-B, AI Prompt, or OSINT feeds.</p>
          <MapContainer center={[40, 0]} zoom={2} style={{ height: '400px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {capitals.map(c => (
              <Marker key={c.name} position={[c.lat, c.lon]}>
                <Popup>{c.name}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {activeTab === 'cameras' && (
        <div>
          <h2>Live Cameras</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            {capitals.map(c => (
              <button key={c.name} onClick={() => setSelectedCam(c)} style={{ background: '#21262d', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px' }}>
                {c.name}
              </button>
            ))}
          </div>
          <div style={{ background: '#161b22', padding: '12px', borderRadius: '8px' }}>
            <h3>{selectedCam.name}</h3>
            <p>Public webcam sources (EarthCam / WebcamTaxi style embeds). Replace with preferred live feeds.</p>
            <a href={selectedCam.cam} target="_blank" rel="noreferrer" style={{ color: '#58a6ff' }}>Open live camera feed →</a>
            <iframe src={selectedCam.cam} style={{ width: '100%', height: '400px', border: 'none', marginTop: '12px', borderRadius: '6px' }} title={selectedCam.name} />
          </div>
        </div>
      )}

      {activeTab === 'jamming' && (
        <div>
          <h2>GPS Jamming Map</h2>
          <MapContainer center={[45, 30]} zoom={4} style={{ height: '500px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {jammingZones.map(z => (
              <Circle key={z.name} center={[z.lat, z.lon]} radius={z.radius} pathOptions={{ color: z.intensity === 'High' ? 'red' : 'orange', fillOpacity: 0.25 }}>
                <Popup>{z.name} – {z.intensity} intensity</Popup>
              </Circle>
            ))}
          </MapContainer>
          <p style={{ marginTop: '8px', fontSize: '0.9rem', opacity: 0.8 }}>Approximate known jamming zones. Wire to live GPSJam or ADS-B anomaly data for real-time.</p>
        </div>
      )}

      {activeTab === 'adsb' && (
        <div>
          <h2>Military ADS-B</h2>
          <p>Filter for military aircraft via OpenSky Network or ADS-B Exchange (military hex codes / callsigns).</p>
          <MapContainer center={[40, 0]} zoom={2} style={{ height: '500px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <Marker position={[38.9, -77]}>
              <Popup>Sample military track (replace with live OpenSky /adsb query)</Popup>
            </Marker>
          </MapContainer>
          <p>Implementation note: Use OpenSky API with military filter or hex list. Requires rate-limit handling or backend proxy.</p>
        </div>
      )}

      {activeTab === 'ai' && (
        <div>
          <h2>AI Regional TLDR</h2>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ask about a region: 'What's happening in Ukraine right now?'"
            style={{ width: '100%', height: '80px', background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: '6px', padding: '8px' }}
          />
          <button onClick={handleAsk} style={{ marginTop: '8px', background: '#238636', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>
            Get TLDR
          </button>
          {aiResponse && <pre style={{ background: '#161b22', padding: '12px', borderRadius: '6px', marginTop: '12px', whiteSpace: 'pre-wrap' }}>{aiResponse}</pre>}
        </div>
      )}

      {activeTab === 'osint' && (
        <div>
          <h2>OSINT Feeds & Reliability</h2>
          <div style={{ marginBottom: '12px' }}>
            <strong>Pinned trusted accounts:</strong>
            <ul>
              {pinnedAccounts.map(a => <li key={a}>{a}</li>)}
            </ul>
            <button onClick={() => setPinnedAccounts([...pinnedAccounts, '@newaccount'])} style={{ background: '#21262d', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px' }}>
              + Pin account
            </button>
          </div>
          <p>Source reliability tags and live X / news pull for emerging regions would go here. Integrate X API or embed timelines for pinned accounts.</p>
        </div>
      )}
    </div>
  );
}
