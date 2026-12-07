import type { Resort } from './resorts';

export type ExplorePlace = {
  id: string; name: string; regionId: string; lat: number; lng: number; kind: string;
  image: string; description: string; hidden: boolean; remote: boolean;
  coordinateAccuracy: 'approximate' | 'verified'; stayIds: string[]; demoStayId: string;
};
export type GuideHotel = {
  id: string; name: string; location: string; regionId: string; image: string;
  nearby: { placeId: string; relationship: string }[]; bookable: false;
};
export type ExploreData = {
  source: string; regions: { id: string; name: string }[]; places: ExplorePlace[];
  guideHotels: GuideHotel[]; stays: Resort[]; demoMode: boolean;
  notices: { photos: string; coordinates: string; trips: string };
};
