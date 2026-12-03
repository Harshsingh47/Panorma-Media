import '../src/lib/env';
import bcrypt from 'bcryptjs';
import {
  AdOwnershipScope,
  AdPlacementCode,
  AdStatus,
  CampaignOwnershipType,
  PrismaClient,
  StationSourceType,
  StationStatus,
  StreamFormat,
  StreamStatus,
  UserRole,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Panorama Group Demo (4 stations + active advertisements)...');

  // 1. Seed Categories
  const categoryData = [
    { name: 'Hindi Radio', slug: 'hindi-radio', description: 'Top Hindi music, talk, and FM stations', icon: 'Music', sortOrder: 1 },
    { name: 'Punjabi Radio', slug: 'punjabi-radio', description: 'Bhangra, folk, and contemporary Punjabi hits', icon: 'Disc3', sortOrder: 2 },
    { name: 'English Radio', slug: 'english-radio', description: 'Global pop, rock, indie, and English talk', icon: 'Radio', sortOrder: 3 },
    { name: 'Bollywood', slug: 'bollywood', description: 'Classic and latest Bollywood soundtracks 24/7', icon: 'Sparkles', sortOrder: 4 },
    { name: 'Regional Music', slug: 'regional-music', description: 'Tamil, Telugu, Marathi, Bengali, and folk streams', icon: 'Globe2', sortOrder: 5 },
    { name: 'News and Talk', slug: 'news-and-talk', description: 'Live breaking news, commentary, and current affairs', icon: 'Newspaper', sortOrder: 6 },
    { name: 'Entertainment', slug: 'entertainment', description: 'Comedy, RJ shows, celebrity interviews, and lifestyle', icon: 'Mic', sortOrder: 7 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  // 2. Seed Languages
  const languageData = [
    { name: 'Hindi', code: 'hi', slug: 'hindi' },
    { name: 'Punjabi', code: 'pa', slug: 'punjabi' },
    { name: 'English', code: 'en', slug: 'english' },
  ];

  const languages: Record<string, string> = {};
  for (const lang of languageData) {
    const record = await prisma.language.upsert({
      where: { slug: lang.slug },
      update: lang,
      create: lang,
    });
    languages[lang.slug] = record.id;
  }

  // 3. Seed Countries, States, Cities
  const inCountry = await prisma.country.upsert({
    where: { code: 'IN' },
    update: { name: 'India', slug: 'india' },
    create: { name: 'India', code: 'IN', slug: 'india' },
  });
  const ukCountry = await prisma.country.upsert({
    where: { code: 'GB' },
    update: { name: 'United Kingdom', slug: 'united-kingdom' },
    create: { name: 'United Kingdom', code: 'GB', slug: 'united-kingdom' },
  });

  const upsertState = async (countryId: string, name: string, slug: string, code?: string) =>
    prisma.state.upsert({
      where: { countryId_slug: { countryId, slug } },
      update: { name, code },
      create: { countryId, name, slug, code },
    });

  const mhState = await upsertState(inCountry.id, 'Maharashtra', 'maharashtra', 'MH');
  const dlState = await upsertState(inCountry.id, 'Delhi', 'delhi', 'DL');
  const pbState = await upsertState(inCountry.id, 'Punjab', 'punjab', 'PB');
  const engState = await upsertState(ukCountry.id, 'England', 'england', 'ENG');

  const upsertCity = async (countryId: string, stateId: string, name: string, slug: string) =>
    prisma.city.upsert({
      where: { stateId_slug: { stateId, slug } },
      update: { name },
      create: { countryId, stateId, name, slug },
    });

  const mumbai = await upsertCity(inCountry.id, mhState.id, 'Mumbai', 'mumbai');
  const newDelhi = await upsertCity(inCountry.id, dlState.id, 'New Delhi', 'new-delhi');
  const chandigarh = await upsertCity(inCountry.id, pbState.id, 'Chandigarh', 'chandigarh');
  const london = await upsertCity(ukCountry.id, engState.id, 'London', 'london');

  // 4. Keep exactly 4 fast, playable demo stations active
  const demoStations = [
    {
      name: 'Mumbai Beats FM (Demo)',
      slug: 'mumbai-beats-fm-demo',
      tagline: '24/7 Bollywood & Indie Hits from Marine Drive',
      description:
        'Demo showcase station featuring Bollywood hits, acoustic sessions, and Mumbai drive-time shows with live sponsor banners.',
      countryId: inCountry.id,
      stateId: mhState.id,
      cityId: mumbai.id,
      languageId: languages['hindi'],
      categorySlugs: ['bollywood', 'hindi-radio', 'entertainment'],
      websiteUrl: 'https://example.org/mumbai-beats',
      contactEmail: 'studio@mumbai-beats.example.org',
      playCount: 18420,
      streamUrl: '/demo-streams/mumbai-beats.wav',
      format: StreamFormat.MP3,
      bitrateKbps: 128,
    },
    {
      name: 'Punjab Virsa Live (Demo)',
      slug: 'punjab-virsa-live-demo',
      tagline: 'Folk, Bhangra & Modern Punjabi Rhythms',
      description:
        'Demo showcase station broadcasting vibrant Punjabi folk, classic bhangra, and Chandigarh morning shows.',
      countryId: inCountry.id,
      stateId: pbState.id,
      cityId: chandigarh.id,
      languageId: languages['punjabi'],
      categorySlugs: ['punjabi-radio', 'regional-music'],
      websiteUrl: 'https://example.org/punjab-virsa',
      contactEmail: 'hello@punjab-virsa.example.org',
      playCount: 14210,
      streamUrl: '/demo-streams/punjab-virsa.wav',
      format: StreamFormat.AAC,
      bitrateKbps: 96,
    },
    {
      name: 'Capital News 24x7 (Demo)',
      slug: 'capital-news-24x7-demo',
      tagline: 'Live National Headlines, Policy & Business Talk',
      description:
        'Demo showcase news and talk station focused on continuous current affairs, briefings, and market commentary.',
      countryId: inCountry.id,
      stateId: dlState.id,
      cityId: newDelhi.id,
      languageId: languages['english'],
      categorySlugs: ['news-and-talk', 'english-radio'],
      websiteUrl: 'https://example.org/capital-news',
      contactEmail: 'newsdesk@capital-news.example.org',
      playCount: 11850,
      streamUrl: '/demo-streams/capital-news.wav',
      format: StreamFormat.HLS,
      bitrateKbps: 128,
    },
    {
      name: 'London Skyline Radio (Demo)',
      slug: 'london-skyline-radio-demo',
      tagline: 'UK Charts, Electronic & Late-Night Sessions',
      description:
        'Demo showcase station from central London featuring indie, electronic mixes, and global culture talk.',
      countryId: ukCountry.id,
      stateId: engState.id,
      cityId: london.id,
      languageId: languages['english'],
      categorySlugs: ['english-radio', 'entertainment'],
      websiteUrl: 'https://example.org/london-skyline',
      contactEmail: 'desk@london-skyline.example.org',
      playCount: 9640,
      streamUrl: '/demo-streams/london-skyline.wav',
      format: StreamFormat.MP3,
      bitrateKbps: 192,
    },
  ];

  // Archive any extra demo stations so public demo stays crisp (4 stations)
  const activeSlugs = demoStations.map((s) => s.slug);
  await prisma.radioStation.updateMany({
    where: {
      isDemoFixture: true,
      slug: { notIn: activeSlugs },
    },
    data: { status: StationStatus.ARCHIVED, isFeatured: false },
  });

  const stationIdsBySlug: Record<string, string> = {};

  for (const s of demoStations) {
    const station = await prisma.radioStation.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        tagline: s.tagline,
        description: s.description,
        status: StationStatus.APPROVED,
        streamStatus: StreamStatus.ONLINE,
        isFeatured: true,
        isTrending: true,
        isRecommended: true,
        isDemoFixture: true,
        playCount: s.playCount,
      },
      create: {
        name: s.name,
        slug: s.slug,
        tagline: s.tagline,
        description: s.description,
        countryId: s.countryId,
        stateId: s.stateId,
        cityId: s.cityId,
        languageId: s.languageId,
        websiteUrl: s.websiteUrl,
        contactEmail: s.contactEmail,
        status: StationStatus.APPROVED,
        sourceType: StationSourceType.MANUAL_ADMIN,
        isVerified: false,
        rightsConfirmed: false,
        isDemoFixture: true,
        isFeatured: true,
        isTrending: true,
        isRecommended: true,
        streamStatus: StreamStatus.ONLINE,
        playCount: s.playCount,
        publishedAt: new Date(),
        categories: {
          create: s.categorySlugs.map((slug) => ({
            categoryId: categories[slug],
          })),
        },
        streams: {
          create: {
            streamUrl: s.streamUrl,
            isPrimary: true,
            priority: 1,
            format: s.format,
            bitrateKbps: s.bitrateKbps,
            status: StreamStatus.ONLINE,
          },
        },
      },
    });

    stationIdsBySlug[s.slug] = station.id;

    // Ensure primary stream uses playable demo loop URL
    const existingPrimary = await prisma.stationStream.findFirst({
      where: { stationId: station.id, isPrimary: true },
    });
    if (existingPrimary) {
      await prisma.stationStream.update({
        where: { id: existingPrimary.id },
        data: { streamUrl: s.streamUrl, status: StreamStatus.ONLINE },
      });
    }
  }

  // 5. Seed Ad Placements
  const placementsData: {
    code: AdPlacementCode;
    name: string;
    recommendedWidth: number;
    recommendedHeight: number;
    priorityWeight: number;
  }[] = [
    { code: 'TOP_BANNER', name: 'Top Leaderboard Banner', recommendedWidth: 1200, recommendedHeight: 300, priorityWeight: 10 },
    { code: 'BELOW_PLAYER', name: 'Below Radio Player Banner', recommendedWidth: 970, recommendedHeight: 250, priorityWeight: 8 },
    { code: 'SIDEBAR', name: 'Station Sidebar Banner', recommendedWidth: 300, recommendedHeight: 600, priorityWeight: 7 },
    { code: 'BOTTOM_BANNER', name: 'Bottom Directory Banner', recommendedWidth: 728, recommendedHeight: 90, priorityWeight: 5 },
    { code: 'FEATURED_PROMO', name: 'Featured Promotional Card', recommendedWidth: 600, recommendedHeight: 300, priorityWeight: 6 },
  ];

  const placementIds: Record<string, string> = {};
  for (const p of placementsData) {
    const rec = await prisma.adPlacement.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
    placementIds[p.code] = rec.id;
  }

  // 6. Seed Demo Advertising Campaigns & Active Advertisements
  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  const existingAdsCount = await prisma.advertisement.count();
  if (existingAdsCount === 0) {
    const brandCampaign = await prisma.campaign.create({
      data: {
        name: 'SoundPro Studio Launch Campaign',
        advertiserName: 'SoundPro Audio India',
        description: 'Platform-wide audio gear promotion across top Indian and UK radio stations.',
        ownershipType: CampaignOwnershipType.PLATFORM_SPONSORED,
        priority: 100,
        startDate: now,
        endDate: nextYear,
        status: AdStatus.ACTIVE,
      },
    });

    const fintechCampaign = await prisma.campaign.create({
      data: {
        name: 'PaySwift Business Banking',
        advertiserName: 'PaySwift Digital',
        description: 'Platform-managed campaign targeting urban commuters and news listeners.',
        ownershipType: CampaignOwnershipType.PLATFORM_PAID,
        priority: 80,
        startDate: now,
        endDate: nextYear,
        status: AdStatus.ACTIVE,
      },
    });

    await prisma.advertisement.createMany({
      data: [
        {
          ownershipScope: AdOwnershipScope.PLATFORM_CAMPAIGN,
          campaignId: brandCampaign.id,
          placementId: placementIds['TOP_BANNER'],
          title: 'SoundPro Studio X1 Wireless Headphones — 25% Launch Offer',
          description: 'Engineered for crisp vocal clarity and deep bass. Free express delivery across India & UK.',
          badgeText: 'Sponsored · Platform Campaign',
          destinationUrl: 'https://example.org/soundpro-offer',
          ctaLabel: 'Shop Studio X1',
          accentColor: 'indigo',
          status: AdStatus.ACTIVE,
          startDate: now,
          endDate: nextYear,
        },
        {
          ownershipScope: AdOwnershipScope.PLATFORM_CAMPAIGN,
          campaignId: fintechCampaign.id,
          placementId: placementIds['BELOW_PLAYER'],
          title: 'PaySwift Zero-Fee Merchant Settlements for Creators & Broadcasters',
          description: 'Instant UPI & global payouts with real-time revenue dashboards.',
          badgeText: 'Sponsored · Fintech Partner',
          destinationUrl: 'https://example.org/payswift',
          ctaLabel: 'Open Free Account',
          accentColor: 'emerald',
          status: AdStatus.ACTIVE,
          startDate: now,
          endDate: nextYear,
        },
        {
          ownershipScope: AdOwnershipScope.STATION_OWNED,
          stationId: stationIdsBySlug['mumbai-beats-fm-demo'],
          placementId: placementIds['SIDEBAR'],
          title: 'Mumbai Beats Live Concert Weekend — Early Bird Passes',
          description: 'Station sponsor spotlight: Book front-row passes at Bandra Amphitheatre this Saturday.',
          badgeText: 'Station Sponsor',
          destinationUrl: 'https://example.org/mumbai-concert',
          ctaLabel: 'Book Passes',
          accentColor: 'amber',
          status: AdStatus.ACTIVE,
          startDate: now,
          endDate: nextYear,
        },
        {
          ownershipScope: AdOwnershipScope.PLATFORM_CAMPAIGN,
          campaignId: brandCampaign.id,
          placementId: placementIds['BOTTOM_BANNER'],
          title: 'Advertise Your Brand Across Live Online Radio Stations',
          description: 'Reach engaged listeners with targeted banners, station sponsorships, and real-time CTR tracking.',
          badgeText: 'Sponsored · Advertise With Us',
          destinationUrl: '/admin/ads',
          ctaLabel: 'Manage Demo Ads',
          accentColor: 'slate',
          status: AdStatus.ACTIVE,
          startDate: now,
          endDate: nextYear,
        },
      ],
    });
  }

  // 7. Seed Demo Admin and Demo Station Owner (owns Mumbai Beats FM (Demo))
  const adminPasswordHash = await bcrypt.hash('AdminDemo123!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@airwaveatlas.example.org' },
    update: {},
    create: {
      email: 'admin@airwaveatlas.example.org',
      passwordHash: adminPasswordHash,
      fullName: 'Platform Admin',
      role: UserRole.ADMIN,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
    },
  });

  const ownerPasswordHash = await bcrypt.hash('OwnerDemo123!', 10);
  const demoOwnerUser = await prisma.user.upsert({
    where: { email: 'owner@mumbaibeats.example.org' },
    update: {},
    create: {
      email: 'owner@mumbaibeats.example.org',
      passwordHash: ownerPasswordHash,
      fullName: 'Rohan Sharma (Mumbai Beats)',
      role: UserRole.STATION_OWNER,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
    },
  });

  const demoOwnerProfile = await prisma.stationOwner.upsert({
    where: { userId: demoOwnerUser.id },
    update: {},
    create: {
      userId: demoOwnerUser.id,
      organizationName: 'Mumbai Beats Media Pvt Ltd',
      contactEmail: demoOwnerUser.email,
      verifiedAt: new Date(),
    },
  });

  if (stationIdsBySlug['mumbai-beats-fm-demo']) {
    await prisma.stationManager.upsert({
      where: {
        stationId_stationOwnerId: {
          stationId: stationIdsBySlug['mumbai-beats-fm-demo'],
          stationOwnerId: demoOwnerProfile.id,
        },
      },
      update: {},
      create: {
        stationId: stationIdsBySlug['mumbai-beats-fm-demo'],
        stationOwnerId: demoOwnerProfile.id,
        role: 'PRIMARY_OWNER',
      },
    });
  }

  console.log('Demo seed completed: 4 active stations, 4 active ads, admin & demo owner accounts.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
