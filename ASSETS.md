# Image sources

## Reference-inspired redesign artwork

`clientend/public/images/hillside-hero-v2.png` was generated with the built-in ImageGen tool for the customer-site redesign. It is an illustrative fictional hillside lodge, used only for the hero and trip banner. Property and room cards continue to use the images stored in the backend by hotel management. The original generated image was copied into the project without overwriting an existing asset.

Generation prompt:

> Use case: photorealistic-natural. Asset type: wide panoramic hero background for Bandarban Resort Hub, a responsive resort discovery website. Generate a single high-quality photorealistic landscape photograph, approximately 3:1 panoramic composition. A warm wooden hillside resort lodge occupies the RIGHT THIRD of the image, with broad covered veranda, dark sloping roof, simple wooden chairs and soft amber interior lights. Dense tropical green forest covers rolling hills of Bandarban Bangladesh, layers of blue-green ridges and white valley mist spreading across the LEFT TWO THIRDS into the distance. Natural leafy branches frame top corners. Late afternoon with warm pale peach light near horizon, richly natural green foliage, quiet inviting atmosphere. Leave uncluttered dark forest and distant hills on left for large white website text; no text should appear in the generated asset. Camera from a hillside slightly above neighboring valley, eye-level lodge balcony on right. Tropical Bangladeshi hills, no alpine snow, no tall mountains, no pool, no people, no logos, no lettering, no watermark. It is an illustrative fictional resort photograph, not an image of a specific real hotel. Detailed believable timber, tasteful architecture, editorial travel photography rather than a 3D render.

## Existing photographic assets

The local photographs are presentation assets, not evidence of the fictional demo hotels or their actual rooms.

- `clientend/public/images/bandarban-hills.jpg`: Atik Chowdhury, Nilgiri / Bandarban landscape. Source: https://unsplash.com/photos/green-trees-on-mountain-under-white-clouds-during-daytime-_vL6mbbHZkI . Image: https://images.unsplash.com/photo-1756174313696-e3a6c2cd622a .
- `forest-cabin.jpg`: illustrative architecture image, https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8 .
- `pool-retreat.jpg`: illustrative resort pool image, https://images.unsplash.com/photo-1540541338287-41700207dee6 .
- `hill-cottage.jpg`: illustrative cottage image, https://images.unsplash.com/photo-1449844908441-8829872d2607 .
- `room.jpg`: illustrative hotel room interior, https://images.unsplash.com/photo-1611892440504-42a792e24d32 .

Remote photographs were downloaded with resize/quality parameters for local serving. Participating hotels should replace these with their authorized property/room photographs before launch. The hotel/admin portals support local photo uploads and HTTPS photo URLs.

## Explore Places

- `clientend/public/images/explore/{bridge,hill-deck,hills,waterfall,lake}.jpg` are the five representative images embedded in the user-supplied `faltu.docx`. They are labeled as illustrative, not verified property or destination photographs.
- `clientend/public/maps/bangladesh-districts.json` is a coordinate-rounded copy of geoBoundaries gbOpen Bangladesh ADM2 simplified GeoJSON, boundary ID `BGD-ADM2-16705992`, 2020 boundaries. Source: Bangladesh Bureau of Statistics (BBS) / OCHA ROAP, via https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/ . License: [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Geometry was downloaded from snapshot `1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc`; coordinates rounded to five decimal places and properties reduced to district names. Attribution is also visible on the map.
- Street-map tiles: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Satellite tiles: Esri World Imagery, attribution “Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community”, verified against the service metadata at https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer?f=pjson . Elevation data: [Mapterhorn](https://mapterhorn.com/attribution), via https://tiles.mapterhorn.com/tilejson.json (Terrarium encoding). The 3D view uses MapLibre GL JS; Leaflet supplies the 2D fallback. Internet is needed for imagery/elevation tiles; district boundaries, guide images and destination pins are served locally. Terrain height is displayed with 1.5× exaggeration for legibility, and the default tilted view can be switched to 2D.
- Destination pins are approximate editorial area locations, not verified navigation coordinates. All 33 destination pins fall inside the supplied Bandarban polygon. Demo accommodation uses its destination's area pin and does not represent a real property entrance.
