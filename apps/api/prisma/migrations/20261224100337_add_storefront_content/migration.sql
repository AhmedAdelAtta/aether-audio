-- CreateTable
CREATE TABLE "homepage_content" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "flagshipProductId" UUID,
    "heroEyebrow" VARCHAR(120) NOT NULL DEFAULT '',
    "heroHeadlineLine1" VARCHAR(80) NOT NULL DEFAULT 'Sound,',
    "heroHeadlineLine2" VARCHAR(80) NOT NULL DEFAULT 'without',
    "heroHeadlineLine3" VARCHAR(80) NOT NULL DEFAULT 'limits.',
    "heroDescription" TEXT NOT NULL DEFAULT 'Immersive sound. Adaptive noise cancellation. Uncompromising design.',
    "heroImageUrl" TEXT NOT NULL DEFAULT '/assets/products/aether-one/aether-one-hero.png',
    "heroImageAlt" TEXT NOT NULL DEFAULT 'AETHER ONE graphite headphones with satin metallic earcups',
    "heroPrimaryCta" VARCHAR(120) NOT NULL DEFAULT '',
    "heroSecondaryCta" VARCHAR(120) NOT NULL DEFAULT 'Customize',
    "performanceHeading" TEXT NOT NULL DEFAULT 'Performance without compromise.',
    "performanceCta" VARCHAR(120) NOT NULL DEFAULT 'Explore the technology',
    "craftsmanshipLabel" VARCHAR(120) NOT NULL DEFAULT 'Craftsmanship',
    "craftsmanshipHeading" TEXT NOT NULL DEFAULT 'Every detail, considered.',
    "craftsmanshipDescription" TEXT NOT NULL DEFAULT 'Satin-finished metal, carefully machined surfaces and soft memory-foam cushions. Designed to feel as refined as they sound.',
    "craftsmanshipImageUrl" TEXT NOT NULL DEFAULT '/assets/products/aether-one/aether-one-detail.png',
    "craftsmanshipImageAlt" TEXT NOT NULL DEFAULT 'Detailed view of the AETHER ONE metal housing and leather cushion',
    "craftsmanshipCta" VARCHAR(120) NOT NULL DEFAULT 'Discover our engineering',
    "immersionLabel" VARCHAR(120) NOT NULL DEFAULT 'Immersion',
    "immersionHeading" TEXT NOT NULL DEFAULT 'Hear everything. Feel nothing else.',
    "immersionDescription" TEXT NOT NULL DEFAULT 'Adaptive noise cancellation creates space for what matters. From busy journeys to quiet moments, listening becomes your own experience.',
    "immersionImageUrl" TEXT NOT NULL DEFAULT '/assets/products/aether-one/aether-one-lifestyle.png',
    "immersionImageAlt" TEXT NOT NULL DEFAULT 'A listener wearing AETHER ONE headphones in a modern interior',
    "immersionCta" VARCHAR(120) NOT NULL DEFAULT '',
    "listeningEyebrow" VARCHAR(120) NOT NULL DEFAULT 'Adaptive noise cancellation',
    "listeningHeading" TEXT NOT NULL DEFAULT 'Your world.',
    "listeningHighlight" TEXT NOT NULL DEFAULT 'Your volume.',
    "listeningDescription" TEXT NOT NULL DEFAULT 'Explore how adjusting the noise filter can change the listening experience, from awareness to focused immersion.',
    "studioEyebrow" VARCHAR(120) NOT NULL DEFAULT 'AETHER Studio',
    "studioHeading" TEXT NOT NULL DEFAULT 'Make it',
    "studioHighlight" TEXT NOT NULL DEFAULT 'unmistakably yours.',
    "studioCta" VARCHAR(120) NOT NULL DEFAULT 'Enter AETHER Studio',
    "collectionEyebrow" VARCHAR(120) NOT NULL DEFAULT 'The collection',
    "collectionHeading" TEXT NOT NULL DEFAULT 'Different by design.',
    "collectionDescription" TEXT NOT NULL DEFAULT 'Explore our collection and find the sound that feels like you.',
    "collectionCta" VARCHAR(120) NOT NULL DEFAULT 'View collection',
    "closingHeading" TEXT NOT NULL DEFAULT 'Find your',
    "closingHighlight" TEXT NOT NULL DEFAULT 'AETHER.',
    "closingDescription" TEXT NOT NULL DEFAULT 'Compare the collection and discover the sound that suits you.',
    "closingCta" VARCHAR(120) NOT NULL DEFAULT 'Compare models',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepage_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "storefront_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "brandName" VARCHAR(120) NOT NULL DEFAULT 'AETHER Audio',
    "brandTagline" VARCHAR(255) NOT NULL DEFAULT 'Sound, without limits.',
    "seoTitle" VARCHAR(160) NOT NULL DEFAULT 'AETHER Audio — Sound, without limits.',
    "seoDescription" TEXT NOT NULL DEFAULT 'Discover premium audio, precision engineering and uncompromising design with AETHER Audio.',
    "footerText" TEXT NOT NULL DEFAULT 'Fictional brand. Interactive concept project.',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "storefront_settings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "homepage_content" ADD CONSTRAINT "homepage_content_flagshipProductId_fkey" FOREIGN KEY ("flagshipProductId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
