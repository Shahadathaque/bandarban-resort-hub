"use client";

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BedDouble, Check, ChevronDown, ExternalLink, Images, MapPin, Mountain, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { api, assetURL } from '@/lib/api';
import { money, type Resort } from '@/lib/resorts';
import type { ExploreData, ExplorePlace } from '@/lib/explore';
import type { LiveRoom } from './live-rooms';
import Modal from './modal';

type Props = {
  place: ExplorePlace; data: ExploreData; suggestions: ExplorePlace[];
  onSelect: (id: string) => void; onStay: (resort: Resort) => void; onBackMap: () => void;
};

export default function DestinationDetails(props: Props) {
  const stays=props.data.stays.filter(stay=>stay.explorePlaceId===props.place.id);
  const [stayId,setStayId]=useState(stays[0]?.id||'');
  const stay=stays.find(item=>item.id===stayId)||stays[0];
  return <>{stays.length>1&&<label className="story-stay-picker">Hotels at this destination<select value={stay?.id||''} onChange={event=>setStayId(event.target.value)}>{stays.map(stay=><option value={stay.id} key={stay.id}>{stay.name} · {money(stay.price)} / night</option>)}</select></label>}<DestinationDetailsBody key={stay?.id||'none'} {...props} stay={stay}/></>;
}
function DestinationDetailsBody({ place, data, suggestions, onSelect, onStay, onBackMap, stay }: Props & {stay?:Resort}) {
  const [details, setDetails] = useState<{ resort: Resort; rooms: LiveRoom[] } | null>(null);
  const [loading, setLoading] = useState(Boolean(stay));
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const closePhotos = useCallback(() => setPhotoIndex(null), []);
  const region = data.regions.find(item => item.id === place.regionId)?.name;
  const displayStay = details?.resort || stay;
  const hotels = data.guideHotels.filter(hotel => hotel.nearby.some(link => link.placeId === place.id));

  useEffect(() => {
    if (!stay) return;
    let active = true;
    setLoading(true); setError('');
    api<{ resort: Resort; rooms: LiveRoom[] }>(`/resorts/${stay.id}`).then(result => { if (active) setDetails(result); })
      .catch(cause => { if (active) setError((cause as Error).message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [stay, attempt]);

  const photos = [
    { image: place.image, title: `${place.name} · representative scenery` },
    ...(displayStay ? [{ image: displayStay.image, title: `${displayStay.name} · illustrative exterior` }] : []),
    ...(details?.rooms.map(room => ({ image: room.image, title: `${room.name} · illustrative room` })) || []),
  ].filter((photo, index, all) => photo.image && all.findIndex(item => item.image === photo.image) === index);
  const mapsURL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, Bandarban, Bangladesh`)}`;

  return <article className="place-story">
    <div className="place-story-topline"><button onClick={onBackMap}><ArrowLeft size={16}/>Back to the map</button><span><MapPin size={14}/>{region}, Bandarban</span></div>
    <div className="place-story-heading"><div><span className="eyebrow">{place.hidden ? 'A HIDDEN CORNER OF BANDARBAN' : 'YOUR NEXT LITTLE ESCAPE'}</span><h2 id="destination-details-title" tabIndex={-1}>{place.name}</h2><p>{place.description}</p></div><div className="place-story-badges"><span><Mountain size={15}/>{place.kind}</span>{place.hidden && <span><Sparkles size={15}/>Hidden gem</span>}</div></div>
    <div className={`place-story-gallery ${photos.length < 3 ? 'two-photos' : ''}`}>
      {photos.slice(0, 3).map((photo, index) => <button key={photo.image} className={`story-photo story-photo-${index}`} onClick={() => setPhotoIndex(index)} aria-label={`Enlarge ${photo.title}`}><img src={assetURL(photo.image)} alt={photo.title}/><span>{index === 0 ? 'The place' : index === 1 ? 'Your demo stay' : 'Inside the room'}</span></button>)}
      <button className="story-all-photos" onClick={() => setPhotoIndex(0)}><Images size={16}/>View photos</button>
    </div>
    <p className="story-image-note">Representative destination and accommodation photos · Approximate area pins · Fictional demo stays</p>
    <div className="place-story-layout">
      <div className="place-story-main">
        <section className="story-stay-section">
          <div className="story-section-title"><div><span className="eyebrow">STAY A LITTLE LONGER</span><h3>A place to call your own.</h3></div><BedDouble size={26} strokeWidth={1.3}/></div>
          {displayStay ? <>
            <div className="story-hotel-heading"><span className="demo-pill">Fictional demo stay</span><h4>{displayStay.name}</h4><p><MapPin size={14}/>{displayStay.location}</p></div>
            <p className="story-hotel-description">{displayStay.description}</p>
            <div className="story-amenities">{displayStay.amenities.map(amenity => <span key={amenity}><Check size={14}/>{amenity}</span>)}</div>
            {loading && <div className="story-rooms-loading" role="status">Loading room photos and current rates…</div>}
            {error && <div className="story-rooms-error" role="alert"><p>{error}</p><button className="text-button" onClick={() => setAttempt(value => value + 1)}>Retry room details</button></div>}
            {!loading && !error && details?.rooms.length === 0 && <p className="access-note">This stay has no open room types right now.</p>}
            <div className="story-room-list">{details?.rooms.map(room => <article className="story-room-card" key={room.id}>
              <button className="story-room-image" onClick={() => setPhotoIndex(Math.max(0, photos.findIndex(photo => photo.image === room.image)))} aria-label={`Enlarge ${room.name} photo`}><img src={assetURL(room.image || '/images/room.jpg')} alt={`${room.name} · illustrative room photo`} loading="lazy"/><span><Images size={13}/>Room photo</span></button>
              <div className="story-room-content"><span className="eyebrow">{room.type}</span><h4>{room.name}</h4><p className="story-room-capacity"><Users size={14}/>Up to {room.capacity} guests</p><p>{room.description}</p><div className="story-room-amenities">{room.amenities.map(amenity => <span key={amenity}>{amenity}</span>)}</div><div className="story-room-bottom"><div><strong>{money(room.price)}</strong><small> / night · demo rate</small></div><button className="button button-small" onClick={() => onStay(displayStay)}>View & book <ArrowUpRight size={15}/></button></div></div>
            </article>)}</div>
          </> : <p className="access-note">No demo accommodation is currently published for this destination.</p>}
        </section>
        <section className="story-discoveries">
          <div className="story-section-title"><div><span className="eyebrow">THERE’S MORE AROUND THE CORNER</span><h3>Hidden gems & nearby discoveries.</h3></div><Sparkles size={26} strokeWidth={1.3}/></div>
          <p className="story-section-description">Explore more of {region}. Curated hotel links and other same-region suggestions; some need a separate drive or trek.</p>
          {suggestions.length ? <div className="discovery-photo-grid">{suggestions.map(item => <button className="discovery-photo-card" key={item.id} onClick={() => onSelect(item.id)}><div><img src={assetURL(item.image)} alt={`Representative ${item.kind.toLowerCase()} scenery`} loading="lazy"/>{item.hidden && <span><Sparkles size={11}/>Hidden gem</span>}<i><ArrowUpRight size={18}/></i></div><h4>{item.name}</h4><p>{item.kind} · {data.regions.find(region => region.id === item.regionId)?.name}</p></button>)}</div> : <p className="access-note">The supplied guide does not identify other nearby places for this area. Choose another pin to explore more.</p>}
        </section>
        {hotels.length > 0 && <details className="story-source-guide"><summary><div><span className="eyebrow">FROM YOUR DOCUMENT</span><h3>Hotel & attraction connections</h3><p>{hotels.length} reference hotel{hotels.length > 1 ? 's' : ''} mention this destination</p></div><ChevronDown size={20}/></summary><p>These guide hotels have no booking inventory here. The relationship labels distinguish nearby spots from longer trips.</p>{hotels.map(hotel => <details key={hotel.id} className="story-guide-hotel"><summary>{hotel.name}<ChevronDown size={16}/></summary><p>{hotel.location}</p><div>{hotel.nearby.map(link => { const destination = data.places.find(item => item.id === link.placeId); return destination && <button key={link.placeId} onClick={() => onSelect(link.placeId)}><img src={assetURL(destination.image)} alt="" loading="lazy"/><span><strong>{destination.name}</strong><small>{link.relationship}</small></span><ArrowUpRight size={15}/></button>; })}</div></details>)}</details>}
      </div>
      <aside className="story-booking-aside"><div className="story-booking-summary"><span className="eyebrow">YOUR BASE IN THE HILLS</span><h3>{displayStay?.name || place.name}</h3>{displayStay && <><p className="story-summary-rate"><strong>{money(displayStay.price)}</strong><span> / night</span></p><small>Starting demo rate · Select dates to check availability</small><div className="story-summary-specs"><span><BedDouble size={17}/>{details?.rooms.length ?? '—'} room type{details?.rooms.length === 1 ? '' : 's'}</span><span><Users size={17}/>Up to {displayStay.capacity} guests / room</span></div><button className="button full" disabled={loading || Boolean(error) || !details?.rooms.length} onClick={() => onStay(displayStay)}>View rooms & book <ArrowUpRight size={16}/></button></>}
        <a href={mapsURL} target="_blank" rel="noreferrer" className="story-google-link"><MapPin size={16}/>Open destination in Google Maps<ExternalLink size={13}/></a><p className="story-demo-policy"><ShieldCheck size={17}/>Demo bookings only. Availability and totals are checked by the backend. No real payment is collected.</p>
      </div><div className="story-travel-note"><Mountain size={20}/><h4>A little planning goes a long way.</h4><p>{place.remote ? 'This is a remote destination. Confirm local access, a guide and your route before travelling.' : 'The map pin marks the approximate destination area. Confirm the route and current access before travelling.'}</p></div></aside>
    </div>
    {photoIndex !== null && photos[photoIndex] && <div className="explore-photo-dialog"><Modal title={photos[photoIndex].title} onClose={closePhotos} wide><img className="story-lightbox-image" src={assetURL(photos[photoIndex].image)} alt={photos[photoIndex].title}/><div className="story-lightbox-thumbs">{photos.map((photo, index) => <button key={photo.image} className={index === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(index)} aria-label={`Show ${photo.title}`} aria-pressed={index === photoIndex}><img src={assetURL(photo.image)} alt={photo.title}/></button>)}</div><p className="small-note">Illustrative photography. These images do not verify a real property or destination.</p></Modal></div>}
  </article>;
}
