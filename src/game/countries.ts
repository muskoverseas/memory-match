export type RegionId = 'asia' | 'europe' | 'americas' | 'africa' | 'oceania';

export interface Country {
  /** Two-letter code; also the file name of the flag and fact picture. */
  code: string;
  name: string;
  /** Short form that fits on a card (for example "UAE"). Falls back to `name`. */
  cardName?: string;
  region: RegionId;
  /** One short sentence a child can read. */
  fact: string;
}

export interface Region {
  id: RegionId;
  name: string;
  /** Countries in the order the trip visits them; stage N of the region introduces country N. */
  countries: Country[];
}

function region(id: RegionId, name: string, rows: [code: string, name: string, fact: string, cardName?: string][]): Region {
  return {
    id,
    name,
    countries: rows.map(([code, countryName, fact, cardName]) => ({ code, name: countryName, fact, cardName, region: id })),
  };
}

// The order inside each region matters: the first six countries have clearly
// different flags, so the small early boards never show two look-alikes.
export const REGIONS: Region[] = [
  region('asia', 'Asia', [
    ['jp', 'Japan', 'Japan’s bullet trains race along at 320 km an hour.'],
    ['in', 'India', 'The peacock is India’s national bird.'],
    ['cn', 'China', 'Giant pandas live in the wild only in China.'],
    ['kr', 'South Korea', 'Kimchi, a spicy cabbage dish, is eaten with almost every meal.'],
    ['th', 'Thailand', 'The elephant is Thailand’s national animal.'],
    ['id', 'Indonesia', 'Komodo dragons, the world’s biggest lizards, live only in Indonesia.'],
    ['my', 'Malaysia', 'Malaysia has the tallest twin towers in the world.'],
    ['sg', 'Singapore', 'Singapore is a city and a country at once. Its national flower is an orchid.'],
    ['ae', 'United Arab Emirates', 'The tallest building in the world is in Dubai.', 'UAE'],
    ['sa', 'Saudi Arabia', 'Saudi Arabia is a huge country with no rivers at all.'],
    ['lk', 'Sri Lanka', 'Sri Lanka is famous all over the world for its tea.'],
    ['np', 'Nepal', 'Mount Everest, the highest mountain on Earth, is in Nepal.'],
  ]),
  region('europe', 'Europe', [
    ['gb', 'United Kingdom', 'London’s famous red buses have two floors.', 'UK'],
    ['fr', 'France', 'The Eiffel Tower in Paris is as tall as an 80-floor building.'],
    ['de', 'Germany', 'Germany has thousands of castles.'],
    ['es', 'Spain', 'Spain grows more olives than any other country.'],
    ['gr', 'Greece', 'The Olympic Games began in Greece more than 2,700 years ago.'],
    ['se', 'Sweden', 'The red wooden Dala horse is Sweden’s most famous toy.'],
    ['it', 'Italy', 'Pizza was invented in Italy.'],
    ['pt', 'Portugal', 'Little yellow trams climb the steep hills of Lisbon.'],
    ['nl', 'Netherlands', 'The Netherlands has more than 1,000 windmills.'],
    ['ch', 'Switzerland', 'Swiss cheese is famous for its holes.'],
    ['no', 'Norway', 'Vikings sailed from Norway in long wooden ships.'],
    ['tr', 'Turkey', 'Turkey lies in two continents, and hot-air balloons fill its skies.'],
  ]),
  region('americas', 'The Americas', [
    ['us', 'United States', 'The bald eagle is the national bird of the United States.', 'USA'],
    ['ca', 'Canada', 'The beaver is Canada’s national animal.'],
    ['mx', 'Mexico', 'Chocolate first came from ancient Mexico.'],
    ['br', 'Brazil', 'Most of the Amazon, the world’s biggest rainforest, is in Brazil.'],
    ['ar', 'Argentina', 'Thousands of penguins nest on Argentina’s coast.'],
    ['cl', 'Chile', 'Giant stone heads stand on Chile’s Easter Island.'],
    ['co', 'Colombia', 'Colombia is famous for its bright green emeralds.'],
    ['pe', 'Peru', 'Llamas live high up in Peru’s Andes mountains.'],
    ['cu', 'Cuba', 'Colourful cars from the 1950s still drive around Cuba.'],
    ['jm', 'Jamaica', 'Jamaica’s national bird is a hummingbird.'],
    ['uy', 'Uruguay', 'Uruguay hosted and won the very first football World Cup, in 1930.'],
    ['cr', 'Costa Rica', 'Slow, sleepy sloths live in Costa Rica’s rainforests.'],
  ]),
  // New regions are always added at the end: a stage's number is its saved
  // key, so the regions above must keep their places.
  region('africa', 'Africa', [
    ['za', 'South Africa', 'South Africa has three capital cities.'],
    ['ke', 'Kenya', 'Lions, elephants and giraffes roam Kenya’s wide grasslands.'],
    ['eg', 'Egypt', 'Egypt’s Great Pyramid is about 4,500 years old.'],
    ['ng', 'Nigeria', 'More people live in Nigeria than in any other country in Africa.'],
    ['ma', 'Morocco', 'Morocco has a mountain town where almost every house is painted blue.'],
    ['tz', 'Tanzania', 'Kilimanjaro, the highest mountain in Africa, is in Tanzania.'],
    ['gh', 'Ghana', 'Ghana grows lots of the cocoa beans that chocolate is made from.'],
    ['et', 'Ethiopia', 'Coffee was first found growing in Ethiopia.'],
    ['mg', 'Madagascar', 'Lemurs live in the wild only in Madagascar.'],
    ['sn', 'Senegal', 'Senegal has a lake that can turn bright pink.'],
    ['ug', 'Uganda', 'About half of the world’s mountain gorillas live in Uganda.'],
    ['bw', 'Botswana', 'Botswana has more elephants than any other country.'],
  ]),
  region('oceania', 'Australia & Oceania', [
    ['au', 'Australia', 'Koalas live in the wild only in Australia.'],
    ['pg', 'Papua New Guinea', 'People in Papua New Guinea speak more than 800 languages.', 'P. New Guinea'],
    ['fj', 'Fiji', 'Fiji is made up of more than 300 islands.'],
    ['vu', 'Vanuatu', 'In Vanuatu you can watch a volcano rumble and glow.'],
    ['ki', 'Kiribati', 'Kiribati is one of the first places on Earth to see each new day.'],
    ['pw', 'Palau', 'Palau has a lake filled with millions of golden jellyfish.'],
    ['ws', 'Samoa', 'Many homes in Samoa have no walls, so the sea breeze blows through.'],
    ['sb', 'Solomon Islands', 'The Solomon Islands are made up of nearly 1,000 islands.', 'Solomon Is.'],
    ['to', 'Tonga', 'Humpback whales swim to Tonga’s warm seas to have their babies.'],
    ['fm', 'Micronesia', 'On Micronesia’s island of Yap, giant stone discs were used as money.'],
    ['mh', 'Marshall Islands', 'Sailors of the Marshall Islands made sea maps from sticks and shells.', 'Marshall Is.'],
    ['nz', 'New Zealand', 'The kiwi, a bird that cannot fly, lives only in New Zealand.'],
  ]),
];

export const COUNTRIES: Country[] = REGIONS.flatMap((r) => r.countries);

const COUNTRY_BY_CODE: Record<string, Country> = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));

export function getCountry(code: string): Country {
  const country = COUNTRY_BY_CODE[code];
  if (!country) throw new Error(`Unknown country code: ${code}`);
  return country;
}

export function getRegion(id: RegionId): Region {
  return REGIONS.find((r) => r.id === id)!;
}

/**
 * Flags that are easy to confuse at card size. A board avoids holding both
 * flags of a pair whenever it has other countries to choose from.
 */
export const LOOK_ALIKE_FLAGS: [string, string][] = [
  ['id', 'sg'],
  ['fr', 'nl'],
  ['fr', 'it'],
  ['ca', 'pe'],
  ['ar', 'uy'],
  ['gh', 'et'],
  ['gh', 'sn'],
  ['au', 'nz'],
  ['ws', 'to'],
  ['pw', 'fm'],
];
