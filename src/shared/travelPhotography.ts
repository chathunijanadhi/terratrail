type TravelPhoto = { source: number; description: string };

export const travelPhotos = {
  ella: { source: require('../../assets/ella-bridge.jpg'), description: 'Nine Arch Bridge in the green hills of Ella, Sri Lanka' },
  sigiriya: { source: require('../../assets/sigiriya.jpg'), description: 'Aerial view of Sigiriya rock fortress in Sri Lanka' },
  dolomites: { source: require('../../assets/dolomites.jpg'), description: 'Lago di Braies reflecting the Italian Dolomites' },
  fuji: { source: require('../../assets/mount-fuji.jpg'), description: 'Chureito Pagoda and Mount Fuji in Japan' },
} satisfies Record<string, TravelPhoto>;

export const featuredDestinations = [
  { code: 'LK', photo: travelPhotos.sigiriya },
  { code: 'JP', photo: travelPhotos.fuji },
  { code: 'IT', photo: travelPhotos.dolomites },
] as const;
