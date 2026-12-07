import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { createExploreMapStyle } from '../../clientend/src/lib/terrain-map.ts';

const districts=JSON.parse(fs.readFileSync(new URL('../../clientend/public/maps/bangladesh-districts.json',import.meta.url),'utf8'));

test('3D map style is accepted by the installed renderer specification',()=>{
  const style=createExploreMapStyle(districts);
  assert.deepEqual(validateStyleMin(style).map(error=>error.message),[]);
  // Validate the activated terrain too, including its actual elevation source.
  assert.deepEqual(validateStyleMin({...style,terrain:{source:'elevation',exaggeration:1.5}}).map(error=>error.message),[]);
});

test('the map boundary and every destination pin remain inside Bandarban',()=>{
  const feature=districts.features.find(item=>item.properties.name==='Bandarban');
  assert.ok(feature);
  const polygons=feature.geometry.type==='MultiPolygon'?feature.geometry.coordinates:[feature.geometry.coordinates];
  const inRing=(point,ring)=>{
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j];
      if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    return inside;
  };
  const {places}=JSON.parse(fs.readFileSync(new URL('../../shared/explore.json',import.meta.url),'utf8'));
  for(const place of places)assert.ok(polygons.some(polygon=>inRing([place.lng,place.lat],polygon[0])&&!polygon.slice(1).some(ring=>inRing([place.lng,place.lat],ring))),`${place.name} is outside the enabled district`);
});

test('horizontal swipes pan in both directions without taking over wheel zoom or pinch',async()=>{
  const {horizontalWheelPan}=await import('../../clientend/src/lib/map-gestures.ts');
  const wheel={deltaX:0,deltaY:0,deltaMode:0,ctrlKey:false,shiftKey:false};
  assert.equal(horizontalWheelPan({...wheel,deltaX:85,deltaY:3},1200),85);
  assert.equal(horizontalWheelPan({...wheel,deltaX:-85,deltaY:-3},1200),-85);
  assert.equal(horizontalWheelPan({...wheel,deltaY:70},1200),null);
  assert.equal(horizontalWheelPan({...wheel,deltaX:40,ctrlKey:true},1200),null);
  assert.equal(horizontalWheelPan({...wheel,deltaY:-12,ctrlKey:true},1200),null);
  assert.equal(horizontalWheelPan({...wheel,deltaY:3,shiftKey:true,deltaMode:1},1200),48);
  assert.equal(horizontalWheelPan({...wheel,deltaX:-1,deltaMode:2},1200),-1200);
  assert.equal(horizontalWheelPan({...wheel,shiftKey:true},1200),null);
});
