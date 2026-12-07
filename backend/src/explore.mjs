import fs from 'node:fs';

// Authored reference content from the supplied guide; live stays are read from the DB.
export const exploreCatalog = JSON.parse(fs.readFileSync(new URL('../../shared/explore.json', import.meta.url), 'utf8'));

export async function seedExploreDemo(db) {
  const owner = await db.get("SELECT id FROM users WHERE id='demo-owner' AND role='owner'");
  await db.transaction(async tx => {
    for (const [index, place] of exploreCatalog.places.entries()) {
      if (await tx.get('SELECT id FROM resorts WHERE id=?', [place.demoStayId])) continue;
      const suffix = ['Jhum Cottage', 'Cloud Resort', 'Hill Lodge'][index % 3];
      const price = 1800 + (index % 8) * 550;
      const metadata = {
        id: place.demoStayId, name: `${place.name.replace(' / Alir Surang', '')} ${suffix}`,
        location: `${place.name} area, Bandarban (fictional demo stay)`,
        area: exploreCatalog.regions.find(region => region.id === place.regionId).name,
        price, rating: 0, reviews: 0, image: ['/images/hill-cottage.jpg', '/images/forest-cabin.jpg', '/images/pool-retreat.jpg'][index % 3],
        tag: 'Fictional demo stay', category: ['Cozy cottages', 'Nature retreats', 'Budget friendly'][index % 3],
        amenities: ['Restaurant', 'Mountain view'], capacity: 2 + index % 3,
        room: ['Jhum Double Cottage', 'Valley View Room', 'Hillside Family Room'][index % 3],
        description: `A fictional ${suffix.toLowerCase()} for exploring the ${place.name} area. This property, its location, rooms and rates are illustrative; no real accommodation is represented.`,
        explorePlaceId: place.id, fictional: true,
      };
      await tx.run('INSERT INTO resorts (id,owner_id,name,area,location,price,status,metadata) VALUES (?,?,?,?,?,?,?,?)', [metadata.id, owner?.id || null, metadata.name, metadata.area, metadata.location, price, 'published', JSON.stringify(metadata)]);
      await tx.run('INSERT INTO rooms (id,resort_id,name,price,capacity,inventory,metadata) VALUES (?,?,?,?,?,?,?)', [`${metadata.id}-standard`, metadata.id, metadata.room, price, metadata.capacity, 3, JSON.stringify({type:'Cottage',description:metadata.description,amenities:metadata.amenities,image:'/images/room.jpg'})]);
    }
  });
}
