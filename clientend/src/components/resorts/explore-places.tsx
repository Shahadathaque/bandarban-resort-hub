"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BedDouble, Compass, Expand, Layers, MapPin, Mountain, Search, Sparkles } from 'lucide-react';
import { api, assetURL } from '@/lib/api';
import type { Resort } from '@/lib/resorts';
import type { ExploreData } from '@/lib/explore';
import PlacesMap from './places-map';
import DestinationDetails from './destination-details';
import Modal from './modal';

export default function ExplorePlaces({ onStay, initialPlaceId = null }: { onStay: (resort: Resort) => void; initialPlaceId?: string | null }) {
  const [data, setData] = useState<ExploreData | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [district, setDistrict] = useState(Boolean(initialPlaceId));
  const [selectedId, setSelectedId] = useState<string | null>(initialPlaceId);
  const [region, setRegion] = useState('all');
  const [query, setQuery] = useState('');
  const [gemsOnly, setGemsOnly] = useState(false);
  const [stayLayer, setStayLayer] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [terrain, setTerrain] = useState(true);
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite');
  const [selectionRequest, setSelectionRequest] = useState(0);
  const detailsRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const closeMap = useCallback(() => setExpanded(false), []);

  useEffect(() => {
    let active = true;
    setError('');
    const load = () => api<ExploreData>('/explore').then(result => { if (active) { setData(result); setError(''); } }).catch(cause => { if (active) setError((cause as Error).message); });
    void load(); window.addEventListener('focus', load); const timer=setInterval(load,20000);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', load); };
  }, [attempt]);

  useEffect(() => {
    if (!selectionRequest || expanded) return;
    const frame = requestAnimationFrame(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      detailsRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
      detailsRef.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [selectionRequest, expanded]);

  const places = useMemo(() => data?.places.filter(place => (region === 'all' || place.regionId === region) && (!gemsOnly || place.hidden) && `${place.name} ${data.regions.find(item => item.id === place.regionId)?.name} ${place.kind}`.toLowerCase().includes(query.toLowerCase())) || [], [data, region, gemsOnly, query]);
  const selected = data?.places.find(place => place.id === selectedId);
  const suggestions = useMemo(() => selected ? (data?.places.filter(place => place.id !== selected.id && (place.regionId === selected.regionId || data?.stays.some(stay=>stay.explorePlaceId===selected.id && stay.nearbyPlaceIds?.includes(place.id)))) || []).sort((a, b) => Number(b.hidden) - Number(a.hidden)).slice(0, 6) : [], [data, selected]);
  const relatedIds = useMemo(() => suggestions.map(place => place.id), [suggestions]);
  const stayNames = useMemo(() => Object.fromEntries(data?.stays.map(stay => [stay.id, stay.name]) || []), [data]);
  const stayPrices = useMemo(() => Object.fromEntries(data?.stays.map(stay => [stay.id, stay.price]) || []), [data]);
  const mapPlaces = useMemo(() => stayLayer ? places.filter(place => stayNames[place.demoStayId]) : places, [places, stayLayer, stayNames]);

  function selectPlace(id: string) {
    setDistrict(true); setSelectedId(id); setExpanded(false);
    setSelectionRequest(value => value + 1);
  }
  function selectRelated(id: string) { setRegion('all'); setQuery(''); setGemsOnly(false); selectPlace(id); }
  function resetCountry() { setDistrict(false); setSelectedId(null); setSelectionRequest(0); }
  function backToMap() { mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  const mapProps = { places: mapPlaces, district, selectedId, relatedIds, stayNames, stayPrices, stays: stayLayer, terrain, basemap, onEnter: () => setDistrict(true), onSelect: selectPlace };

  const mapControls = <div className="atlas-map-controls">
    <div className="atlas-view-switch"><button className={basemap === 'satellite' ? 'active' : ''} aria-pressed={basemap === 'satellite'} onClick={() => setBasemap('satellite')}><Layers size={14}/>Satellite</button><button className={basemap === 'streets' ? 'active' : ''} aria-pressed={basemap === 'streets'} onClick={() => setBasemap('streets')}>Map</button></div>
    <button className={`atlas-3d-toggle ${terrain ? 'active' : ''}`} aria-pressed={terrain} onClick={() => setTerrain(!terrain)}><Mountain size={15}/>{terrain ? '3D' : '2D'}</button>
    <button className="atlas-expand" aria-label="Expand map" onClick={() => setExpanded(true)}><Expand size={16}/></button>
  </div>;

  return <section className="atlas-page container">
    <div className="atlas-heading"><div><span className="eyebrow"><span/>A LITTLE CLOSER TO NATURE</span><h1>Find your corner<br/>of <em>Bandarban.</em></h1></div><div className="atlas-heading-note"><Compass size={27} strokeWidth={1.2}/><p>Follow the hills. Find a hidden waterfall.<br/>Stay somewhere worth waking up in.</p><span>{data?.places.length ?? '…'} places. Countless little escapes.</span></div></div>
    <div className="atlas-demo-note"><Sparkles size={14}/><p>Demo preview · Fictional stays, sample rates and representative photography. Destination pins are approximate.</p></div>
    {error && <div className="notice explore-error" role="alert"><p>{error}</p><button className="outline-button" onClick={() => setAttempt(value => value + 1)}>Retry</button></div>}
    {!data && !error && <div className="explore-loading" role="status"><Compass size={30}/>Gathering your destinations…</div>}
    {data && <>
      <div ref={mapRef} className="atlas-explorer">
        <div className="atlas-explorer-top"><div><span className="atlas-live-dot"/><strong>{district ? 'Bandarban, from a different perspective' : 'Your journey begins in Bangladesh'}</strong></div><span>{district ? `${places.length} places to explore` : 'One district is open for exploration'}</span></div>
        <div className={`atlas-map-stage ${district ? 'in-district' : 'country-view'}`}>
          <PlacesMap {...mapProps}/>
          <aside className="atlas-floating-panel">
            {!district ? <div className="atlas-country-card"><div className="atlas-country-icon"><Mountain size={30} strokeWidth={1.2}/></div><span className="eyebrow">THE HILLS ARE CALLING</span><h2>A different kind<br/>of getaway.</h2><p>Start with Bandarban. Wander through cloud-covered ridges, quiet valleys and the places in between.</p><div className="atlas-country-stats"><span><strong>{data.places.length}</strong>places</span><span><strong>{data.stays.length}</strong>demo stays</span></div><button className="button" onClick={() => setDistrict(true)}>Explore Bandarban <ArrowUpRight size={16}/></button><small>Or click the highlighted district on the map.</small></div> : <>
              <div className="atlas-panel-header"><button className="atlas-back" onClick={resetCountry}><ArrowLeft size={14}/>Bangladesh</button><h2>Where to next?</h2><label className="atlas-search"><Search size={16}/><input aria-label="Search destinations" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a lake, hill or waterfall…"/>{query && <button aria-label="Clear destination search" onClick={() => setQuery('')}>×</button>}</label><div className="atlas-panel-filters"><select aria-label="Filter by region" value={region} onChange={event => setRegion(event.target.value)}><option value="all">All areas</option>{data.regions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button className={gemsOnly ? 'active' : ''} aria-pressed={gemsOnly} onClick={() => setGemsOnly(!gemsOnly)}><Sparkles size={13}/>Hidden gems</button></div></div>
              <div className="atlas-place-list" aria-label="Bandarban destinations">{places.map(place => <button key={place.id} className={selectedId === place.id ? 'active' : ''} onClick={() => selectPlace(place.id)} aria-pressed={selectedId === place.id}><img src={assetURL(place.image)} alt="" loading="lazy"/><span><strong>{place.name}</strong><small>{place.kind} · {data.regions.find(item => item.id === place.regionId)?.name}</small></span>{place.hidden ? <Sparkles size={14}/> : <ArrowUpRight size={14}/>}</button>)}{places.length === 0 && <div className="atlas-list-empty"><p>No places match your filters.</p><button className="text-button" onClick={() => { setQuery(''); setRegion('all'); setGemsOnly(false); }}>Show all places</button></div>}</div>
            </>}
          </aside>
          <div className="atlas-map-overlay-controls">{mapControls}</div>
          {district && <div className="atlas-marker-switch"><button className={!stayLayer ? 'active' : ''} aria-pressed={!stayLayer} onClick={() => setStayLayer(false)}><MapPin size={14}/>Places</button><button className={stayLayer ? 'active' : ''} aria-pressed={stayLayer} onClick={() => setStayLayer(true)}><BedDouble size={14}/>Stays & prices</button></div>}
        </div>
        <div className="atlas-map-footer"><span><i/>Scroll or pinch to zoom · Select a pin to see its stay and nearby discoveries</span><button onClick={() => setExpanded(true)}>Explore in full view <ArrowUpRight size={14}/></button></div>
      </div>
      {!selected && <div className="atlas-below-map"><span className="atlas-step-number">01</span><div><h2>A place first. The rest follows.</h2><p>Select a destination pin to discover its stay, room photos, nightly rates and more places in the area.</p></div><MapPin size={26} strokeWidth={1.2}/></div>}
      {selected && <div ref={detailsRef} className="atlas-selected-details" aria-labelledby="destination-details-title"><DestinationDetails key={selected.id} place={selected} data={data} suggestions={suggestions} onSelect={selectRelated} onStay={onStay} onBackMap={backToMap}/></div>}
      <div className="atlas-footnotes"><p>{data.notices.coordinates}</p><p>{data.notices.photos} {data.notices.trips}</p></div>
      {expanded && <div className="atlas-full-map-dialog"><Modal title="Bandarban · A new perspective" onClose={closeMap} wide><div className="atlas-expanded-map"><PlacesMap {...mapProps}/><div className="atlas-map-overlay-controls">{mapControls}</div><div className="atlas-expanded-jump"><label>Jump to a place<select aria-label="Select a destination in the expanded map" value={selectedId || ''} onChange={event => { if (event.target.value) selectPlace(event.target.value); }}><option value="">Choose a destination</option>{places.map(place => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label><p>Select a pin to open its full details below the map.</p>{!district && <button className="button button-small" onClick={() => setDistrict(true)}>Explore Bandarban <ArrowUpRight size={14}/></button>}</div></div></Modal></div>}
    </>}
  </section>;
}
