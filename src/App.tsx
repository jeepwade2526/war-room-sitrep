import { useState, useEffect, useCallback } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const ResponsiveGridLayout = WidthProvider(Responsive);

const topOsint = [
  { handle: '@sentdefender', name: 'Sentdefender' },
  { handle: '@Osinttechnical', name: 'OSINTtechnical' },
  { handle: '@IntelCrab', name: 'Intel Crab' },
  { handle: '@OsintDefender', name: 'OSINT Defender' },
  { handle: '@TheIntelFrog', name: 'Intel Frog' },
  { handle: '@Conflicts', name: 'Conflicts' },
  { handle: '@CalibreObscura', name: 'Calibre Obscura' },
  { handle: '@Nrg8000', name: 'NRG' },
  { handle: '@ELINTNews', name: 'ELINT News' },
  { handle: '@AuroraIntel', name: 'Aurora Intel' },
];

const defaultLayouts = {
  lg: [
    { i: 'ticker', x: 0, y: 0, w: 12, h: 2 },
    { i: 'adsb', x: 0, y: 2, w: 6, h: 6 },
    { i: 'ships', x: 6, y: 2, w: 6, h: 6 },
    { i: 'jamming', x: 0, y: 8, w: 6, h: 6 },
    { i: 'cameras', x: 6, y: 8, w: 6, h: 6 },
    { i: 'worldnews', x: 0, y: 14, w: 4, h: 6 },
    { i: 'aiinsights', x: 4, y: 14, w: 4, h: 6 },
    { i: 'osint', x: 8, y: 14, w: 4, h: 6 },
    { i: 'ai', x: 4, y: 14, w: 4, h: 6 },
    { i: 'map', x: 8, y: 14, w: 4, h: 6 },
  ],
};

const newsSources = [
  { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'Reuters World', url: 'https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
];

function NewsTicker() {
  const [headlines, setHeadlines] = useState<{title: string; link?: string}[]>([{ title: 'Loading breaking news…' }]);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const proxy = 'https://api.rss2json.com/v1/api.json?rss_url=';
        const res = await fetch(proxy + encodeURIComponent(newsSources[0].url));
        const data = await res.json();
        if (data.items) {
          const items = data.items.slice(0, 12).map((item: any) => ({ title: item.title, link: item.link }));
          setHeadlines(items.length ? items : [{ title: 'No headlines available' }]);
        }
      } catch {
        setHeadlines([
          { title: 'Ukraine conflict updates · Middle East tensions · Global military movements' },
          { title: 'Live OSINT feeds active · ADS-B & AIS monitoring · GPS jamming tracked' },
        ]);
      }
      setLastRefresh(new Date());
    };
    fetchNews();
    const interval = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', background: '#111827', padding: '8px 0', borderRadius: 8, height: '100%', display: 'flex', alignItems: 'center', position: 'relative' }}>
      <div style={{ display: 'inline-block', animation: 'ticker 40s linear infinite', fontSize: 14 }}>
        <strong style={{ color: '#ef4444', marginRight: 16 }}>BREAKING · </strong>
        {headlines.map((h, i) => (
          h.link ? (
            <a key={i} href={h.link} target="_blank" rel="noreferrer" style={{ marginRight: 32, color: '#e6edf3', textDecoration: 'none' }}>{h.title} · </a>
          ) : (
            <span key={i} style={{ marginRight: 32 }}>{h.title} · </span>
          )
        ))}
      </div>
      {lastRefresh && (
        <span style={{ position: 'absolute', right: 12, fontSize: 11, color: '#8b949e', background: '#111827', padding: '2px 6px' }}>
          Updated {lastRefresh.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}

function WorldNews() {
  const [items, setItems] = useState<{title: string; link: string; source: string; pubDate?: string}[]>([]);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  const sources = [
    { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    { name: 'Reuters', url: 'https://www.reutersagency.com/feed/?best-topics=world&post_type=best' },
  ];

  const fetchAll = async () => {
    setLoading(true);
    const proxy = 'https://api.rss2json.com/v1/api.json?rss_url=';
    const all: any[] = [];
    for (const s of sources) {
      try {
        const res = await fetch(proxy + encodeURIComponent(s.url));
        const data = await res.json();
        if (data.items) {
          data.items.slice(0, 6).forEach((it: any) => {
            all.push({ title: it.title, link: it.link, source: s.name, pubDate: it.pubDate });
          });
        }
      } catch {}
    }
    all.sort((a, b) => (b.pubDate || '').localeCompare(a.pubDate || ''));
    setItems(all.slice(0, 15));
    setLastRefresh(new Date());
    setLoading(false);
  };

  useEffect(() => { fetchAll(); const i = setInterval(fetchAll, 8 * 60 * 1000); return () => clearInterval(i); }, []);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: '#8b949e' }}>{loading ? 'Loading…' : `${items.length} headlines`}</span>
        <button onClick={fetchAll} style={{ background: '#1f6feb', color: 'white', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>Refresh</button>
      </div>
      {lastRefresh && <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>Updated {lastRefresh.toLocaleTimeString()}</div>}
      <div style={{ flex: 1, overflow: 'auto', fontSize: 13 }}>
        {items.map((it, i) => (
          <div key={i} style={{ marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #21262d' }}>
            <a href={it.link} target="_blank" rel="noreferrer" style={{ color: '#e6edf3', textDecoration: 'none' }}>{it.title}</a>
            <div style={{ fontSize: 11, color: '#8b949e', marginTop: 2 }}>{it.source}</div>
          </div>
        ))}
        {items.length === 0 && !loading && <div style={{ color: '#8b949e' }}>No headlines available</div>}
      </div>
    </div>
  );
}

function AIInsights() {
  const [brief, setBrief] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const proxy = 'https://api.rss2json.com/v1/api.json?rss_url=';
      const res = await fetch(proxy + encodeURIComponent('http://feeds.bbci.co.uk/news/world/rss.xml'));
      const data = await res.json();
      const titles = (data.items || []).slice(0, 8).map((it: any) => it.title).join('\n- ');
      setBrief(`AI Brief (paste into Grok for full analysis):\n\nTop headlines:\n- ${titles}\n\nProvide a 4-6 sentence TLDR covering military, political, and government developments. Flag any escalation risks.`);
    } catch {
      setBrief('Unable to fetch headlines. Paste recent world news into Grok for a TLDR.');
    }
    setLastRefresh(new Date());
    setLoading(false);
  };

  useEffect(() => { generate(); }, []);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button onClick={generate} disabled={loading} style={{ background: '#238636', color: 'white', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>
          {loading ? 'Generating…' : 'Refresh Brief'}
        </button>
        {lastRefresh && <span style={{ fontSize: 11, color: '#8b949e', alignSelf: 'center' }}>Updated {lastRefresh.toLocaleTimeString()}</span>}
      </div>
      <pre style={{ flex: 1, overflow: 'auto', whiteSpace: 'pre-wrap', fontSize: 12, background: '#0d1117', padding: 8, borderRadius: 4, margin: 0 }}>{brief || 'Generating brief…'}</pre>
    </div>
  );
}

function OsintFeed() {
  const [selected, setSelected] = useState(topOsint[0].handle);
  const [key, setKey] = useState(0);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadScript = () => {
      if ((window as any).twttr) {
        setLoaded(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://platform.twitter.com/widgets.js';
      script.async = true;
      script.onload = () => setLoaded(true);
      document.body.appendChild(script);
    };
    loadScript();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      if ((window as any).twttr?.widgets) {
        (window as any).twttr.widgets.load();
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [selected, key, loaded]);

  const refresh = () => {
    setKey(k => k + 1);
    setLastRefresh(new Date());
  };

  const handle = selected.replace('@', '');

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={selected}
          onChange={e => { setSelected(e.target.value); setLastRefresh(new Date()); }}
          style={{ background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: 4, padding: '4px 8px', fontSize: 13 }}
        >
          {topOsint.map(a => (
            <option key={a.handle} value={a.handle}>{a.name}</option>
          ))}
        </select>
        <button onClick={refresh} style={{ background: '#1f6feb', color: 'white', border: 'none', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>
          Refresh
        </button>
        <a href={`https://x.com/${handle}`} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#58a6ff' }}>Open on X</a>
        {lastRefresh && (
          <span style={{ fontSize: 11, color: '#8b949e' }}>
            Last refreshed: {lastRefresh.toLocaleTimeString()}
          </span>
        )}
      </div>
      <div key={key} style={{ flex: 1, overflow: 'auto', minHeight: 200, background: '#0d1117', borderRadius: 4 }}>
        {loaded ? (
          <a
            className="twitter-timeline"
            data-theme="dark"
            data-height="400"
            data-chrome="nofooter noborders"
            href={`https://x.com/${handle}`}
          >
            Loading @{handle}…
          </a>
        ) : (
          <div style={{ padding: 20, color: '#8b949e', fontSize: 13 }}>Loading X widget…</div>
        )}
      </div>
    </div>
  );
}

function toEmbedUrl(raw: string): string {
  const u = raw.trim();
  if (!u) return '';
  try {
    const url = new URL(u.startsWith('http') ? u : 'https://' + u);
    const host = url.hostname.replace('www.', '');
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let id = '';
      if (host === 'youtu.be') id = url.pathname.slice(1);
      else if (url.pathname.startsWith('/live/')) id = url.pathname.split('/')[2];
      else if (url.pathname.startsWith('/embed/')) id = url.pathname.split('/')[2];
      else id = url.searchParams.get('v') || '';
      if (id) return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1`;
    }
    return u;
  } catch {
    return u;
  }
}

function Tile({ id, title, children, onRemove }: { id: string; title: string; children: React.ReactNode; onRemove: (id: string) => void }) {
  return (
    <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="drag-handle" style={{ background: '#0d1117', padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'move', fontSize: 13, fontWeight: 600 }}>
        <span>{title}</span>
        <button
          onMouseDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onRemove(id); }}
          style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: 16 }}
        >×</button>
      </div>
      <div style={{ flex: 1, padding: 8, overflow: 'auto' }}>{children}</div>
    </div>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [layouts, setLayouts] = useState(defaultLayouts);
  const [tiles, setTiles] = useState(['ticker', 'worldnews', 'aiinsights', 'adsb', 'ships', 'jamming', 'cameras', 'osint', 'ai', 'map']);
  const [camUrl, setCamUrl] = useState('');
  const [cameras, setCameras] = useState<{id: string; url: string}[]>([]);
  const [prompt, setPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('warroom-layouts');
    if (saved) {
      try { setLayouts(JSON.parse(saved)); } catch {}
    }
    const savedTiles = localStorage.getItem('warroom-tiles');
    if (savedTiles) {
      try { setTiles(JSON.parse(savedTiles)); } catch {}
    }
  }, []);

  const onLayoutChange = useCallback((_: any, allLayouts: any) => {
    setLayouts(allLayouts);
    localStorage.setItem('warroom-layouts', JSON.stringify(allLayouts));
  }, []);

  const removeTile = (id: string) => {
    setTiles(prev => {
      const next = prev.filter(t => t !== id);
      localStorage.setItem('warroom-tiles', JSON.stringify(next));
      return next;
    });
  };

  const addTile = (id: string) => {
    if (tiles.includes(id)) return;
    setTiles(prev => {
      const next = [...prev, id];
      localStorage.setItem('warroom-tiles', JSON.stringify(next));
      return next;
    });
  };

  if (!authenticated) {
    return (
      <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#161b22', padding: 32, borderRadius: 12, textAlign: 'center', maxWidth: 360 }}>
          <h1 style={{ marginTop: 0 }}>SITREP · War Room</h1>
          <p>Password required</p>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && password === 'Yard2888' && setAuthenticated(true)}
            placeholder="Enter password"
            style={{ width: '100%', padding: 10, background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: 6, marginBottom: 12 }}
          />
          <button
            onClick={() => password === 'Yard2888' && setAuthenticated(true)}
            style={{ background: '#238636', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 6, width: '100%' }}
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  const tileContent: Record<string, { title: string; content: React.ReactNode }> = {
    ticker: { title: 'Live Breaking News Ticker', content: <NewsTicker /> },
    adsb: {
      title: 'ADS-B Exchange (Military Filter)',
      content: (
        <iframe
          src="https://globe.adsbexchange.com/"
          style={{ width: '100%', height: '100%', border: 'none', minHeight: 300 }}
          title="ADS-B"
          allow="fullscreen"
        />
      ),
    },
    ships: {
      title: 'MarineTraffic (AIS / Ships)',
      content: (
        <iframe
          src="https://www.marinetraffic.com/"
          style={{ width: '100%', height: '100%', border: 'none', minHeight: 300 }}
          title="Ships"
        />
      ),
    },
    jamming: {
      title: 'GPS Jamming Map',
      content: (
        <iframe
          src="https://gpsjam.org/"
          style={{ width: '100%', height: '100%', border: 'none', minHeight: 300 }}
          title="GPS Jam"
        />
      ),
    },
    cameras: {
      title: 'Live Cameras',
      content: (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              value={camUrl}
              onChange={e => setCamUrl(e.target.value)}
              placeholder="Paste YouTube, HLS, or live stream URL"
              style={{ flex: 1, padding: 6, background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: 4, fontSize: 13 }}
            />
            <button
              onClick={() => {
                if (!camUrl.trim()) return;
                const embed = toEmbedUrl(camUrl);
                setCameras(prev => [...prev, { id: Date.now().toString(), url: embed }]);
                setCamUrl('');
              }}
              style={{ background: '#1f6feb', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 4 }}
            >
              Add
            </button>
          </div>
          {cameras.length === 0 ? (
            <div style={{ color: '#8b949e', fontSize: 13 }}>Add up to 4 streams. YouTube watch/live links are auto-converted to embeds.</div>
          ) : (
            <div style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: cameras.length === 1 ? '1fr' : '1fr 1fr',
              gap: 6,
              minHeight: 0,
            }}>
              {cameras.map(c => (
                <div key={c.id} style={{ position: 'relative', background: '#0d1117', borderRadius: 4, overflow: 'hidden', minHeight: 140 }}>
                  <button
                    onClick={() => setCameras(prev => prev.filter(x => x.id !== c.id))}
                    style={{ position: 'absolute', top: 4, right: 4, zIndex: 2, background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: 4, width: 22, height: 22, cursor: 'pointer' }}
                  >×</button>
                  <iframe
                    src={c.url}
                    style={{ width: '100%', height: '100%', border: 'none', minHeight: 140 }}
                    title="Camera"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    worldnews: {
      title: 'World News',
      content: <WorldNews />,
    },
    aiinsights: {
      title: 'AI Insights',
      content: <AIInsights />,
    },
    osint: {
      title: 'Live OSINT X Feed',
      content: <OsintFeed />,
    },
    ai: {
      title: 'AI Regional TLDR (Grok)',
      content: (
        <div>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ask about military, politics, or government situation in a region…"
            style={{ width: '100%', height: 80, background: '#0d1117', color: 'white', border: '1px solid #30363d', borderRadius: 4, padding: 6, marginBottom: 8 }}
          />
          <button
            onClick={() => setAiResponse(`Paste into Grok for live analysis:\n\n${prompt || 'Current military, political, and government situation in [region]?'}\n\nProvide TLDR: Military | Politics | Government | Key developments.`)}
            style={{ background: '#238636', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 4, marginBottom: 8 }}
          >
            Generate Prompt
          </button>
          {aiResponse && <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, background: '#0d1117', padding: 8, borderRadius: 4 }}>{aiResponse}</pre>}
        </div>
      ),
    },
    map: {
      title: 'World Overview Map',
      content: (
        <MapContainer center={[30, 20]} zoom={2} style={{ height: '100%', minHeight: 250, borderRadius: 4 }}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <Marker position={[38.9, -77]}><Popup>Washington DC</Popup></Marker>
          <Marker position={[51.5, -0.1]}><Popup>London</Popup></Marker>
          <Marker position={[48.85, 2.35]}><Popup>Paris</Popup></Marker>
          <Marker position={[50.45, 30.52]}><Popup>Kyiv</Popup></Marker>
          <Marker position={[55.75, 37.62]}><Popup>Moscow</Popup></Marker>
          <Marker position={[45.42, -75.7]}><Popup>Ottawa</Popup></Marker>
          <Marker position={[23.1, -82.4]}><Popup>Havana</Popup></Marker>
        </MapContainer>
      ),
    },
  };

  return (
    <div style={{ fontFamily: 'system-ui', background: '#0a0e17', color: '#e6edf3', minHeight: '100vh', padding: 12 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem' }}>SITREP · War Room</h1>
        <div style={{ fontSize: 13, opacity: 0.7 }}>Drag header · Resize · Customize</div>
      </header>

      <div style={{ marginBottom: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.keys(tileContent).map(id => (
          <button
            key={id}
            onClick={() => addTile(id)}
            disabled={tiles.includes(id)}
            style={{
              background: tiles.includes(id) ? '#21262d' : '#1f6feb',
              color: 'white',
              border: 'none',
              padding: '4px 10px',
              borderRadius: 4,
              fontSize: 12,
              cursor: tiles.includes(id) ? 'default' : 'pointer',
            }}
          >
            + {tileContent[id].title.split(' ')[0]}
          </button>
        ))}
      </div>

      <ResponsiveGridLayout
        className="layout"
        layouts={layouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4 }}
        rowHeight={40}
        onLayoutChange={onLayoutChange}
        isDraggable
        isResizable
        draggableHandle=".drag-handle"
        compactType="vertical"
        margin={[8, 8]}
      >
        {tiles.map(id => (
          <div key={id}>
            <Tile id={id} title={tileContent[id]?.title || id} onRemove={removeTile}>
              {tileContent[id]?.content}
            </Tile>
          </div>
        ))}
      </ResponsiveGridLayout>
    </div>
  );
}
