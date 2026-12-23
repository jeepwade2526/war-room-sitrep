import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const topOsint = [
  '@sentdefender', '@Osinttechnical', '@IntelCrab', '@OsintDefender',
  '@TheIntelFrog', '@Conflicts', '@CalibreObscura', '@Nrg8000',
  '@ELINTNews', '@AuroraIntel'
];

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [camUrl, setCamUrl] = useState('');
  const [activeCam, setActiveCam] = useState('');
  const [prompt, setPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');

  if (!authenticated) {
    return (
      <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#161b22', padding: '32px', borderRadius: '12px', textAlign: 'center', maxWidth: '360px' }}>
          <h1 style={{ marginTop: 0 }}>SITREP · War Room</h1>
          <p>Password required</p>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && password === 'Yard2888' && setAuthenticated(true)}
            placeholder="Enter password"
            style={{ width: '100%', padding: '10px', background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: '6px', marginBottom: '12px' }}
          />
          <button
            onClick={() => password === 'Yard2888' && setAuthenticated(true)}
            style={{ background: '#238636', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', width: '100%' }}
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  const loadCam = () => {
    if (camUrl.trim()) setActiveCam(camUrl.trim());
  };

  const handleAsk = () => {
    setAiResponse(`Grok-style TLDR (paste this into Grok for live analysis):\n\n${prompt || 'What is the current military, political, and government situation in the selected region?'}\n\nMilitary: ...\nPolitics: ...\nGovernment: ...`);
  };

  return (
    <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', padding: '16px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>SITREP · War Room</h1>
        <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Live Sources</div>
      </header>

      <div style={{ background: '#161b22', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '0.9rem' }}>
        <strong>LIVE TICKER:</strong> Monitoring ADS-B Exchange · MarineTraffic · GPSJam · Top OSINT accounts
      </div>

      <nav style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['overview', 'cameras', 'ships', 'adsb', 'jamming', 'ai', 'osint'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: activeTab === tab ? '#1f6feb' : '#161b22', color: 'white', border: 'none',
            padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem'
          }}>{tab.toUpperCase()}</button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <div>
          <h2>Overview</h2>
          <p>Use the tabs for live ADS-B Exchange, MarineTraffic, GPSJam, custom cameras, AI TLDR, and OSINT.</p>
          <MapContainer center={[30, 20]} zoom={2} style={{ height: '400px', borderRadius: '8px' }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            <Marker position={[38.9, -77]}><Popup>DC</Popup></Marker>
            <Marker position={[51.5, -0.1]}><Popup>London</Popup></Marker>
            <Marker position={[50.45, 30.52]}><Popup>Kyiv</Popup></Marker>
          </MapContainer>
        </div>
      )}

      {activeTab === 'cameras' && (
        <div>
          <h2>Live Cameras</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              value={camUrl}
              onChange={e => setCamUrl(e.target.value)}
              placeholder="Paste YouTube embed URL, HLS, or live stream link"
              style={{ flex: 1, background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: '6px', padding: '8px' }}
            />
            <button onClick={loadCam} style={{ background: '#238636', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>Load</button>
          </div>
          {activeCam ? (
            activeCam.includes('youtube.com/embed') || activeCam.includes('youtu.be') ? (
              <iframe src={activeCam.includes('embed') ? activeCam : activeCam.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')} width="100%" height="480" style={{ border: 'none', borderRadius: '8px' }} allowFullScreen />
            ) : (
              <iframe src={activeCam} width="100%" height="480" style={{ border: 'none', borderRadius: '8px' }} />
            )
          ) : (
            <div style={{ background: '#161b22', height: '480px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Paste a stream URL and hit Load
            </div>
          )}
        </div>
      )}

      {activeTab === 'ships' && (
        <div>
          <h2>Ship Tracking — MarineTraffic</h2>
          <iframe src="https://www.marinetraffic.com/" width="100%" height="600" style={{ border: 'none', borderRadius: '8px' }} title="MarineTraffic" />
          <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '8px' }}>Full MarineTraffic site embedded. Use their filters for Red Sea, Hormuz, Black Sea, Taiwan Strait.</p>
        </div>
      )}

      {activeTab === 'adsb' && (
        <div>
          <h2>ADS-B — ADS-B Exchange Globe</h2>
          <iframe src="https://globe.adsbexchange.com/" width="100%" height="600" style={{ border: 'none', borderRadius: '8px' }} title="ADS-B Exchange" />
          <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '8px' }}>Full ADS-B Exchange globe. Filter for military as needed on the site.</p>
        </div>
      )}

      {activeTab === 'jamming' && (
        <div>
          <h2>GPS Jamming — gpsjam.org</h2>
          <iframe src="https://gpsjam.org/" width="100%" height="600" style={{ border: 'none', borderRadius: '8px' }} title="GPSJam" />
          <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: '8px' }}>Live GPS jamming map from gpsjam.org.</p>
        </div>
      )}

      {activeTab === 'ai' && (
        <div>
          <h2>AI Regional TLDR (Grok)</h2>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ask Grok: What's the current military, political, and government situation in Ukraine / Taiwan Strait / Hormuz?"
            style={{ width: '100%', height: '100px', background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: '6px', padding: '8px' }}
          />
          <button onClick={handleAsk} style={{ marginTop: '8px', background: '#238636', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>
            Generate Grok Prompt
          </button>
          {aiResponse && <pre style={{ background: '#161b22', padding: '12px', borderRadius: '6px', marginTop: '12px', whiteSpace: 'pre-wrap' }}>{aiResponse}</pre>}
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Copy the generated prompt into Grok for a full live TLDR.</p>
        </div>
      )}

      {activeTab === 'osint' && (
        <div>
          <h2>Top OSINT Accounts</h2>
          <ul style={{ lineHeight: '1.8' }}>
            {topOsint.map(a => <li key={a}><a href={`https://x.com/${a.replace('@','')}`} target="_blank" rel="noreferrer" style={{ color: '#58a6ff' }}>{a}</a></li>)}
          </ul>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Top 10 OSINT accounts. Open their X profiles for live feeds. Reliability varies by post — cross-check.</p>
        </div>
      )}
    </div>
  );
}
