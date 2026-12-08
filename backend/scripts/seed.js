require("dotenv").config();

const connectDB = require("../db");
const Place = require("../models/Place");
const Hotel = require("../models/Hotel");
const Event = require("../models/Event");

// ---------------------------------------------------------------------
// One-time (safe to re-run) migration of the old static content from
// src/data/places.js and src/data/hotels.js into MongoDB.
//
// Local images that used to be bundled via `import img from '../assets/x'`
// have been copied to backend/public/uploads/seed/ and are referenced here
// as "/uploads/seed/<file>" — served by the Express static middleware
// mounted in server.js. Unsplash URLs are left exactly as they were.
//
// Run with:  npm run seed   (from the backend/ folder)
// Re-running is safe — entries are upserted by slug, so existing rows are
// updated in place rather than duplicated.
// ---------------------------------------------------------------------

const PLACES = [
  {
    "slug": "godri-waterfall",
    "category": "waterfalls",
    "name": "Godri Waterfall",
    "tagline": "Gondia’s best-loved monsoon waterfall",
    "heroImg": "/uploads/seed/waterfall.jpg",
    "gallery": [
      "/uploads/seed/waterfall.jpg",
      "/uploads/seed/waterfall-embedded-1.jpg"
    ],
    "summary": "One of the most popular waterfalls near Gondia during monsoon, drawing day-trippers from across the district.",
    "description": [
      "Godri Waterfall is the first name that comes up whenever locals talk about a monsoon getaway near Gondia. Fed entirely by seasonal streams, it swells into a full, roaring curtain of water once the rains set in around July, and stays photogenic well into September.",
      "The approach is an easy, well-trodden path through light forest, making it a comfortable outing for families and first-time visitors. Flat rocks near the base are a popular spot to sit, eat, and watch the water fall."
    ],
    "highlights": [
      "Full flow through the monsoon months",
      "Easy, family-friendly approach",
      "Popular picnic and photography spot",
      "Surrounded by light deciduous forest"
    ],
    "info": {
      "location": "Near Gondia town, Maharashtra",
      "distance": "~18 km from Gondia",
      "bestTime": "July to September (monsoon)",
      "timings": "7:00 AM – 6:00 PM",
      "entryFee": "Free",
      "duration": "2–3 hours"
    },
    "thingsToDo": [
      "Photography of the falls in full flow",
      "Picnicking on the rocks near the base",
      "Short forest walk to the viewpoint"
    ],
    "tips": [
      "Wear shoes with good grip — rocks get slippery when wet.",
      "Avoid getting too close to the edge during heavy rain.",
      "Carry your own drinking water and snacks; there are no stalls on site."
    ]
  },
  {
    "slug": "hazra-falls",
    "category": "waterfalls",
    "name": "Hazra Falls (Hazrafall Waterfall)",
    "tagline": "A forest-fringed waterfall close to Kachargadh",
    "heroImg": "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A scenic waterfall surrounded by forests and wildlife, often combined with a trip to nearby Kachargadh Caves.",
    "description": [
      "Hazra Falls sits deep in the forest belt of Salekasa taluka, only a few kilometres from the historic Kachargadh Caves, which makes it a natural add-on stop for anyone visiting the caves.",
      "The setting is quieter and wilder than Gondia’s more visited falls — thick tree cover, birdsong, and the sound of water make it a favourite with photographers and nature walkers rather than large tour groups."
    ],
    "highlights": [
      "Close to Kachargadh Caves (~7 km)",
      "Dense forest surroundings",
      "Quieter, less crowded than town-side falls",
      "Good for birdwatching en route"
    ],
    "info": {
      "location": "Salekasa taluka, Gondia district",
      "distance": "~55 km from Gondia",
      "bestTime": "August to October",
      "timings": "Daylight hours only",
      "entryFee": "Free",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Combine with a Kachargadh Caves visit",
      "Forest photography and birdwatching",
      "Quiet monsoon picnic"
    ],
    "tips": [
      "Best visited alongside Kachargadh Caves to make the most of the trip.",
      "Roads can be rough in the last stretch — an SUV or bike is preferable."
    ]
  },
  {
    "slug": "duglai-waterfall",
    "category": "waterfalls",
    "name": "Duglai Waterfall",
    "tagline": "Known for its natural beauty and peaceful surroundings",
    "heroImg": "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "Known for its natural beauty and peaceful surroundings, Duglai is a quieter alternative to the district’s busier falls.",
    "description": [
      "Duglai Waterfall tumbles over a modest rocky ledge into a shallow pool, ringed by paddy fields and light woodland typical of the Gondia countryside. It rarely sees crowds, which is exactly its appeal for visitors looking for a calm, unhurried outing.",
      "Locals often stop here on the way to larger attractions, making it an easy addition to a day trip rather than a standalone destination."
    ],
    "highlights": [
      "Peaceful, low-crowd atmosphere",
      "Shallow pool at the base",
      "Surrounded by paddy fields and woodland",
      "Easy stop on longer day trips"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~25 km from Gondia",
      "bestTime": "August to September",
      "timings": "7:00 AM – 6:00 PM",
      "entryFee": "Free",
      "duration": "1 hour"
    },
    "thingsToDo": [
      "Quiet picnicking",
      "Photography of the surrounding paddy landscape"
    ],
    "tips": [
      "Flow reduces quickly after the monsoon — plan an August visit for the best water levels."
    ]
  },
  {
    "slug": "gangulpara-waterfall",
    "category": "waterfalls",
    "name": "Gangulpara Waterfall",
    "tagline": "A hidden gem ideal for nature lovers and photographers",
    "heroImg": "https://images.unsplash.com/photo-1444492417251-9c84a5fa18e0?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1444492417251-9c84a5fa18e0?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A hidden gem ideal for nature lovers and photographers, tucked away from the district’s main tourist routes.",
    "description": [
      "Gangulpara stays largely off the standard tourist trail, which is precisely why photographers and serious nature walkers seek it out — expect narrow forest tracks, fewer facilities, and a genuinely untouched feel.",
      "The waterfall itself is modest in size but sits in a particularly scenic ravine, with layered rock formations that make for striking long-exposure photography."
    ],
    "highlights": [
      "Off the beaten path",
      "Scenic rocky ravine",
      "Great for long-exposure photography",
      "Minimal crowds year-round"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~30 km from Gondia",
      "bestTime": "August to October",
      "timings": "Daylight hours only",
      "entryFee": "Free",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Landscape and long-exposure photography",
      "Light trekking to the base"
    ],
    "tips": [
      "Go with a local guide or group — the access trail isn’t well signposted.",
      "Mobile network can be patchy; download offline maps beforehand."
    ]
  },
  {
    "slug": "ramrama-waterfall",
    "category": "waterfalls",
    "name": "Ramrama Waterfall",
    "tagline": "Stunning views during the rainy season",
    "heroImg": "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "Ramrama Waterfall offers some of the most striking monsoon views in the region, framed by rolling green hills.",
    "description": [
      "Ramrama is best known for the view rather than the waterfall alone — a wide hillside vantage point looks out over the falls and the surrounding valley, turning a bright, monsoon green during July and August.",
      "It’s a popular short trip for groups looking for a scenic drive with a rewarding stop rather than a long trek."
    ],
    "highlights": [
      "Wide valley viewpoint",
      "Best scenery in peak monsoon",
      "Short, accessible drive",
      "Good group / weekend outing spot"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~35 km from Gondia",
      "bestTime": "July to August",
      "timings": "7:00 AM – 6:00 PM",
      "entryFee": "Free",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Valley viewpoint photography",
      "Monsoon drives"
    ],
    "tips": [
      "Roads can be slick in heavy rain — drive carefully on the approach."
    ]
  },
  {
    "slug": "amgaon-falls",
    "category": "waterfalls",
    "name": "Amgaon Falls",
    "tagline": "A peaceful waterfall destination near Gondia district",
    "heroImg": "https://images.unsplash.com/photo-1467452634642-6f2ffcb1a3b3?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1467452634642-6f2ffcb1a3b3?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "Located near Amgaon town, this peaceful waterfall makes for an easy half-day trip from Gondia.",
    "description": [
      "Amgaon Falls sits close to Amgaon town on the district’s eastern edge, close to the Chhattisgarh border. It’s a low-key, community-favourite spot for evening walks and weekend picnics rather than a major tourist draw.",
      "The setting is calm and green, with small farmland plots bordering the approach road."
    ],
    "highlights": [
      "Close to Amgaon town",
      "Calm, local picnic spot",
      "Easy half-day trip",
      "Farmland views on the approach"
    ],
    "info": {
      "location": "Near Amgaon, Gondia district",
      "distance": "~45 km from Gondia",
      "bestTime": "August to September",
      "timings": "7:00 AM – 6:00 PM",
      "entryFee": "Free",
      "duration": "1 hour"
    },
    "thingsToDo": [
      "Evening walks",
      "Family picnics"
    ],
    "tips": [
      "Best combined with other Amgaon-area stops to make the drive worthwhile."
    ]
  },
  {
    "slug": "nagzira-falls",
    "category": "waterfalls",
    "name": "Nagzira Falls",
    "tagline": "Located near wildlife areas and surrounded by greenery",
    "heroImg": "https://images.unsplash.com/photo-1502786129293-79981df4e689?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "/uploads/seed/forest.jpg",
      "https://images.unsplash.com/photo-1502786129293-79981df4e689?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A forest waterfall on the fringes of the Nagzira wildlife belt, best enjoyed alongside a safari trip.",
    "description": [
      "Sitting near the buffer zone of Nagzira Wildlife Sanctuary, this waterfall benefits from the dense sanctuary forest cover around it — expect thicker greenery, more birdlife, and cooler air than falls closer to town.",
      "Because it borders a protected wildlife area, visitors are asked to stay on marked paths and keep noise levels down."
    ],
    "highlights": [
      "Borders the Nagzira wildlife belt",
      "Dense forest cover",
      "Rich birdlife nearby",
      "Cooler microclimate"
    ],
    "info": {
      "location": "Near Nagzira Wildlife Sanctuary buffer zone",
      "distance": "~62 km from Gondia",
      "bestTime": "October to February",
      "timings": "7:00 AM – 5:30 PM",
      "entryFee": "Free (forest buffer rules apply)",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Birdwatching",
      "Combine with a Nagzira safari"
    ],
    "tips": [
      "Keep to marked trails — this area borders protected forest.",
      "Pair the visit with a morning or evening safari slot at Nagzira."
    ]
  },
  {
    "slug": "navegaon-falls",
    "category": "waterfalls",
    "name": "Navegaon Falls",
    "tagline": "A beautiful seasonal waterfall near Navegaon National Park",
    "heroImg": "https://images.unsplash.com/photo-1546198632-9ef6368bef12?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "/uploads/seed/forest.jpg",
      "https://images.unsplash.com/photo-1546198632-9ef6368bef12?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A seasonal waterfall close to Navegaon National Park, easily paired with a park visit.",
    "description": [
      "Navegaon Falls flows only through the wetter months, fed by run-off from the hills around Navegaon National Park. Its proximity to the park makes it an easy add-on for visitors already heading that way for a safari or boating trip.",
      "The area around the falls shares the same forest character as the national park — teak, bamboo, and mahua trees line the approach."
    ],
    "highlights": [
      "Steps away from Navegaon National Park",
      "Seasonal, monsoon-fed flow",
      "Shares the park’s forest ecosystem",
      "Easy to combine with a park visit"
    ],
    "info": {
      "location": "Near Navegaon National Park, Gondia district",
      "distance": "~65 km from Gondia",
      "bestTime": "July to September",
      "timings": "7:00 AM – 6:00 PM",
      "entryFee": "Free",
      "duration": "1 hour"
    },
    "thingsToDo": [
      "Combine with Navegaon National Park visit",
      "Forest photography"
    ],
    "tips": [
      "Flow is seasonal — check conditions before making a special trip outside monsoon."
    ]
  },
  {
    "slug": "navegaon-national-park",
    "category": "nature-wildlife",
    "type": "wildlife",
    "name": "Navegaon National Park",
    "tagline": "Forests, boating and birdwatching, 65 km from Gondia",
    "heroImg": "/uploads/seed/wildlife.jpg",
    "gallery": [
      "/uploads/seed/wildlife.jpg",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "One of Maharashtra’s oldest national parks, built around the scenic Navegaon Lake and part of the Navegaon-Nagzira Tiger Reserve.",
    "description": [
      "Established in 1975 and spread across roughly 134 sq. km in the Arjuni Morgaon subdivision of Gondia district, Navegaon National Park is centred on Navegaon Lake — an 18th-century reservoir built by the Kohali community under Gond tribal kings. The park is part of the larger Navegaon-Nagzira Tiger Reserve, notified in 2013.",
      "It is home to the Dr. Salim Ali Bird Sanctuary, which hosts nearly 60% of all bird species found in Maharashtra, alongside tigers, leopards, sloth bears, gaur and a rich mix of dry mixed and moist deciduous forest. Elevation within the park ranges from about 30 to 700 metres, giving it varied terrain from lakeside flats to forested hills."
    ],
    "highlights": [
      "Part of the Navegaon-Nagzira Tiger Reserve",
      "Dr. Salim Ali Bird Sanctuary — ~60% of Maharashtra’s bird species",
      "Scenic Navegaon Lake with boating",
      "Treehouse stays inside the park",
      "Jeep safaris through varied terrain"
    ],
    "info": {
      "location": "Arjuni Morgaon subdivision, Gondia district",
      "distance": "~65 km from Gondia",
      "bestTime": "October to May (Nov–Feb best for birdwatching)",
      "timings": "6:00 AM – 6:00 PM (closed Mondays)",
      "entryFee": "₹30 (Indian adult), ₹15 (student), ₹60 (foreign national)",
      "duration": "Half day to full day"
    },
    "thingsToDo": [
      "Jeep safari through the forest",
      "Boating on Navegaon Lake",
      "Birdwatching at the Salim Ali Bird Sanctuary",
      "Treehouse stay",
      "Visit the park museum and interpretation centre"
    ],
    "tips": [
      "Book safaris in advance — daily entries are limited.",
      "Winter mornings are best for both comfort and wildlife activity.",
      "The park is closed during peak monsoon (July–September)."
    ]
  },
  {
    "slug": "nagzira-wildlife-sanctuary",
    "category": "nature-wildlife",
    "type": "wildlife",
    "name": "Nagzira Wildlife Sanctuary",
    "tagline": "Famous for tigers, leopards, deer and jungle safaris",
    "heroImg": "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "/uploads/seed/wildlife.jpg",
      "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A rising tiger and leopard destination spread across the Bhandara and Gondia districts, known for its peaceful, less-crowded safaris.",
    "description": [
      "Established in 1970 and spanning about 152 sq. km across the Bhandara and Gondia districts, Nagzira Wildlife Sanctuary was merged into a larger tiger conservation effort in 2012 after tiger numbers in the area declined. It now supports a healthy and growing population of tigers and leopards.",
      "The sanctuary records 34 species of mammals, 166 species of birds, 36 species of reptiles and four amphibian species, making it one of Central India’s richer eco-conservation zones despite being lesser known than its bigger neighbours."
    ],
    "highlights": [
      "Growing tiger and leopard population",
      "166 recorded bird species",
      "Multiple safari gates (Pitezari, Chorkhamara, Umarzari and more)",
      "Quieter, less crowded than larger reserves",
      "Forest rest houses and cottages available"
    ],
    "info": {
      "location": "Bhandara–Gondia district border",
      "distance": "~60 km from Gondia",
      "bestTime": "October to February (winter)",
      "timings": "7:00 AM – 7:00 PM, two safari slots daily (closed Thursdays)",
      "entryFee": "₹50 onwards",
      "duration": "Half day (per safari)"
    },
    "thingsToDo": [
      "Morning and evening jeep safaris",
      "Wildlife photography",
      "Birdwatching",
      "Stay at a forest cottage inside the buffer zone"
    ],
    "tips": [
      "Open October 1 to mid-June; closed for the monsoon (July–September).",
      "Book safaris online via the Maharashtra eco-tourism portal in advance.",
      "March–April offers the best chance of tiger and leopard sightings."
    ]
  },
  {
    "slug": "new-nagzira-tiger-reserve",
    "category": "nature-wildlife",
    "type": "wildlife",
    "name": "New Nagzira Tiger Reserve",
    "tagline": "Rich biodiversity and unforgettable safari rides",
    "heroImg": "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/wildlife.jpg"
    ],
    "summary": "The newer extension of the Nagzira forest block, offering additional safari gates and buffer-zone trails.",
    "description": [
      "New Nagzira was carved out as an extension to the original Nagzira sanctuary to expand the protected forest corridor connecting it with Navegaon National Park, forming the wider Navegaon-Nagzira Tiger Reserve.",
      "It shares the same rich biodiversity as its neighbour — tiger and leopard sightings, dense teak and bamboo forest, and a network of safari gates including Chorkhamara and Umarzari that see fewer visitors than the main Nagzira gates."
    ],
    "highlights": [
      "Extension of the Nagzira forest corridor",
      "Multiple dedicated safari gates",
      "Fewer crowds than the main reserve",
      "Connects to the wider tiger reserve landscape"
    ],
    "info": {
      "location": "Gondia district, adjoining Nagzira Wildlife Sanctuary",
      "distance": "~65 km from Gondia",
      "bestTime": "October to June",
      "timings": "Morning and evening safari slots",
      "entryFee": "₹50 onwards",
      "duration": "Half day (per safari)"
    },
    "thingsToDo": [
      "Jeep safari on quieter buffer routes",
      "Wildlife and landscape photography"
    ],
    "tips": [
      "Ask your safari operator about combining New Nagzira and Nagzira gates in one trip.",
      "Carry binoculars — sightings here often require a bit more patience."
    ]
  },
  {
    "slug": "navegaon-lake-forest-area",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Navegaon Lake Forest Area",
    "tagline": "A stunning combination of forests and lakeside greenery",
    "heroImg": "/uploads/seed/forest.jpg",
    "gallery": [
      "/uploads/seed/forest.jpg",
      "/uploads/seed/wildlife.jpg"
    ],
    "summary": "The forested shoreline around Navegaon Lake — calm, green, and ideal for a slow walk or a boat ride at sunset.",
    "description": [
      "Wrapping around the historic Navegaon Lake, this forest belt blends open water views with dense tree cover, making it one of the most photogenic corners of Navegaon National Park.",
      "Even outside a formal safari, the lakeside forest paths are a favourite for a relaxed evening walk, with the water turning gold at sunset."
    ],
    "highlights": [
      "Lakeside forest walking paths",
      "Sunset boat rides on Navegaon Lake",
      "Rich birdlife along the shoreline",
      "Cooler microclimate near the water"
    ],
    "info": {
      "location": "Navegaon National Park, Gondia district",
      "distance": "~65 km from Gondia",
      "bestTime": "October to March",
      "timings": "6:00 AM – 6:00 PM",
      "entryFee": "Included with Navegaon National Park entry",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Sunset boating",
      "Lakeside nature walks",
      "Birdwatching"
    ],
    "tips": [
      "Evening light is best for photography here — plan your visit accordingly."
    ]
  },
  {
    "slug": "kachargadh-caves",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Kachargadh Caves",
    "tagline": "A peaceful green zone popular with visitors and photographers",
    "heroImg": "/uploads/seed/kachargad.jpg",
    "gallery": [
      "/uploads/seed/kachargad.jpg",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "Ancient limestone caves believed to be around 25,000 years old, and one of the largest natural cave complexes in Asia.",
    "description": [
      "Located in Salekasa tehsil about 55 km from Gondia, Kachargadh Caves date back to the Paleolithic (Stone Age) era. The main cave measures roughly 180 x 110 x 55 feet, large enough to seat around 2,000 people during festivals, and archaeologists have found stone tools here believed to have been used by early inhabitants.",
      "Beyond their archaeological value, the caves hold deep cultural significance for the Gond community, who believe they house the shrine of Devi Kali Kankali. Every year during the full moon of the Magh month (typically January–February), the Kachargadh Jatra festival draws 20,000–30,000 pilgrims from Maharashtra, Chhattisgarh, Madhya Pradesh and Andhra Pradesh for four days of traditional dance, folk song and cultural exchange — a revival that began in 1984."
    ],
    "highlights": [
      "~25,000-year-old Paleolithic cave site",
      "One of Asia’s largest natural cave complexes",
      "Sacred Kali Kankali shrine for the Gond community",
      "Hosts the annual Kachargadh Jatra festival (Jan/Feb)",
      "Prehistoric rock formations and stone-age artefacts"
    ],
    "info": {
      "location": "Salekasa tehsil, Gondia district",
      "distance": "~55 km from Gondia",
      "bestTime": "Winter (Nov–Feb); festival period during Magh Poornima",
      "timings": "Daylight hours (varies during the Jatra festival)",
      "entryFee": "Free",
      "duration": "2–3 hours"
    },
    "thingsToDo": [
      "Explore the lower and upper caves",
      "Attend the Kachargadh Jatra festival",
      "Combine with a visit to nearby Hazra Falls (~7 km)",
      "Photograph the stalactite formations"
    ],
    "tips": [
      "The lower cave is easy to access; the upper cave involves a steeper climb.",
      "The main cavern can have a strong natural odour — carry water and be prepared.",
      "Time your visit for the Magh Poornima festival for a completely different cultural experience."
    ]
  },
  {
    "slug": "itiadoh-dam",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Itiadoh Dam",
    "tagline": "Scenic views, boating and calm natural surroundings",
    "heroImg": "/uploads/seed/itiadoh.webp",
    "gallery": [
      "/uploads/seed/itiadoh.webp",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A large irrigation reservoir near Arjuni Morgaon, popular for boating, picnics and its calm, green surroundings.",
    "description": [
      "Itiadoh Dam sits about 71 km from Gondia in Arjuni Morgaon taluka and serves primarily as an irrigation source for the district’s paddy fields — Gondia is often called the \"Rice City of Maharashtra.\" The reservoir is also known locally for Katla fish and prawn culture.",
      "Surrounded by low hills and greenery, the dam is a popular stop for family outings, college picnics and photography, with gentle boating available on the reservoir. The nearby Norgyeling Tibetan Settlement, established in 1972 for Tibetan refugees, adds an unexpected cultural layer to a visit — it includes a monastery, a school, and a distinct community shaped by Tibetan traditions."
    ],
    "highlights": [
      "Scenic reservoir with boating",
      "Key irrigation source for local paddy farming",
      "Nearby Norgyeling Tibetan Settlement and monastery",
      "Popular picnic and photography spot",
      "Surrounded by hillocks and greenery"
    ],
    "info": {
      "location": "Arjuni Morgaon taluka, Gondia district",
      "distance": "~71 km from Gondia",
      "bestTime": "October to February",
      "timings": "8:00 AM – 6:00 PM",
      "entryFee": "Free (boating charged separately)",
      "duration": "2–3 hours"
    },
    "thingsToDo": [
      "Boating on the reservoir",
      "Family picnics by the water",
      "Visit the nearby Norgyeling Tibetan Settlement and monastery",
      "Photography of the dam and surrounding hills"
    ],
    "tips": [
      "Easily combined with a trip to Navegaon National Park, which lies close by.",
      "Weekdays are quieter than weekends for a more peaceful visit."
    ]
  },
  {
    "slug": "chorkhamara-forest-trail",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Chorkhamara Forest Trail",
    "tagline": "Perfect for nature walks, photography and peaceful experiences",
    "heroImg": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "/uploads/seed/forest.jpg",
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A quiet forest trail named after the Chorkhamara safari gate, popular with walkers and casual birdwatchers.",
    "description": [
      "Named after the Chorkhamara entry gate shared by the Nagzira and New Nagzira forest blocks, this trail winds through mixed deciduous forest well outside the core safari zones, making it accessible without a jeep safari booking.",
      "It’s a good option for visitors who want a genuine forest-walk experience without committing to a full safari — expect birdsong, dappled light, and the occasional deer sighting from a safe distance."
    ],
    "highlights": [
      "Named after the Chorkhamara safari gate",
      "Accessible without a safari booking",
      "Good for casual birdwatching",
      "Mixed deciduous forest cover"
    ],
    "info": {
      "location": "Near Chorkhamara gate, Gondia district",
      "distance": "~58 km from Gondia",
      "bestTime": "October to February",
      "timings": "7:00 AM – 5:30 PM",
      "entryFee": "Free",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Guided nature walks",
      "Birdwatching",
      "Forest photography"
    ],
    "tips": [
      "Go early morning for the best chance of wildlife activity and cooler temperatures."
    ]
  },
  {
    "slug": "pratapgad-forest-region",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Pratapgad Forest Region",
    "tagline": "A scenic destination filled with lush vegetation and natural beauty",
    "heroImg": "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A lesser-known pocket of dense forest, valued locally for its untouched greenery and quiet trails.",
    "description": [
      "The Pratapgad forest region is one of Gondia’s quieter natural pockets — not part of the major protected reserves, but rich in native vegetation and largely free of crowds.",
      "It’s best suited to visitors who enjoy exploring off-the-radar green spaces rather than ticking off major landmarks — bring a camera and expect a slow, unhurried pace."
    ],
    "highlights": [
      "Untouched, low-crowd forest cover",
      "Native deciduous vegetation",
      "Quiet walking trails",
      "Good for slow, unhurried exploring"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~40 km from Gondia",
      "bestTime": "October to February",
      "timings": "Daylight hours",
      "entryFee": "Free",
      "duration": "1–2 hours"
    },
    "thingsToDo": [
      "Nature walks",
      "Photography of native flora"
    ],
    "tips": [
      "Facilities are minimal — carry water and snacks."
    ]
  },
  {
    "slug": "kachewani-forest-zone",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Kachewani Forest Zone",
    "tagline": "Dense greenery and quiet surroundings create a relaxing atmosphere",
    "heroImg": "https://content.jdmagicbox.com/v2/comp/gondia/b1/9999p7182.7182.180315182817.s4b1/catalogue/biodiversity-park-kudwa-gondia-parks-6Uzr4ugYEI.jpg",
    "gallery": [
      "https://content.jdmagicbox.com/v2/comp/gondia/b1/9999p7182.7182.180315182817.s4b1/catalogue/biodiversity-park-kudwa-gondia-parks-6Uzr4ugYEI.jpg",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A dense, restful green zone near Gondia town, ideal for a short escape without travelling far.",
    "description": [
      "Kachewani Forest Zone is one of the closest patches of dense greenery to Gondia town itself, making it a convenient option when time is short but a dose of nature is needed.",
      "It’s a relaxed, low-key spot — locals use it for evening walks and weekend downtime rather than as a major sightseeing stop."
    ],
    "highlights": [
      "Close to Gondia town",
      "Dense, restful greenery",
      "Popular with locals for evening walks",
      "Easy to combine with in-town errands"
    ],
    "info": {
      "location": "Near Kudwa, Gondia",
      "distance": "~10 km from Gondia",
      "bestTime": "Year-round (best Oct–Feb)",
      "timings": "6:00 AM – 6:30 PM",
      "entryFee": "Free",
      "duration": "30–60 minutes"
    },
    "thingsToDo": [
      "Evening walks",
      "Light photography"
    ],
    "tips": [
      "A great quick stop if you only have a couple of hours in Gondia town."
    ]
  },
  {
    "slug": "darekasa-forest-region",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Darekasa Forest Region",
    "tagline": "Offers scenic forest landscapes and fresh natural surroundings",
    "heroImg": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/04/09/13/53/darekasa-caves.jpg?w=1200&h=-1&s=1",
    "gallery": [
      "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/04/09/13/53/darekasa-caves.jpg?w=1200&h=-1&s=1",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A hilly forest region near Darekasa railway station, known for its caves and cool, forested landscape.",
    "description": [
      "Darekasa sits along the Gondia–Nagpur railway line in a distinctly hillier part of the district, with forest-covered slopes and a set of small caves that draw the occasional trekking group.",
      "The elevation gives the area a noticeably cooler climate than the plains around Gondia town, especially pleasant in the winter months."
    ],
    "highlights": [
      "Hilly, forested terrain",
      "Small local cave formations",
      "Cooler climate than the plains",
      "Accessible via Darekasa railway station"
    ],
    "info": {
      "location": "Darekasa, Gondia district",
      "distance": "~50 km from Gondia",
      "bestTime": "November to February",
      "timings": "Daylight hours",
      "entryFee": "Free",
      "duration": "2 hours"
    },
    "thingsToDo": [
      "Light trekking",
      "Cave exploration",
      "Forest photography"
    ],
    "tips": [
      "Well connected by rail — Darekasa has its own station on the Gondia–Nagpur line."
    ]
  },
  {
    "slug": "pangadi-forest-area",
    "category": "nature-wildlife",
    "type": "nature",
    "name": "Pangadi Forest Area",
    "tagline": "A beautiful area known for greenery and peaceful nature experiences",
    "heroImg": "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A calm, green corner of the district favoured by locals for quiet nature time close to home.",
    "description": [
      "Pangadi Forest Area doesn’t feature on most tourist itineraries, but that’s part of its charm — a genuinely peaceful stretch of greenery used mostly by nearby residents for walks and quiet time outdoors.",
      "If you’re looking to slow down rather than sightsee, Pangadi is a pleasant, uncomplicated stop."
    ],
    "highlights": [
      "Peaceful, uncrowded greenery",
      "Popular with local residents",
      "Good for a relaxed, slow visit"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~22 km from Gondia",
      "bestTime": "October to February",
      "timings": "Daylight hours",
      "entryFee": "Free",
      "duration": "1 hour"
    },
    "thingsToDo": [
      "Quiet nature walks",
      "Photography"
    ],
    "tips": [
      "Minimal facilities on site — treat it as a rest stop rather than a full excursion."
    ]
  },
  {
    "slug": "bhimsons-agro-park",
    "category": "funparks",
    "name": "Bhimson's Agro Park & Tourism",
    "tagline": "Greenery, fun activities and family outings",
    "heroImg": "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/forest.jpg"
    ],
    "summary": "A popular tourist and recreation park near Gondia, well known enough to appear as a local landmark on travel listings.",
    "description": [
      "Bhimson's Agro Park & Tourism is one of Gondia's most recognisable recreation spots — established enough that it's used as a reference landmark for directions and nearby stays on major travel sites.",
      "Expect open green grounds, family-friendly activities and a relaxed agro-tourism setting that works well for a weekend outing without needing a long drive."
    ],
    "highlights": [
      "Well-known local landmark",
      "Open green agro-tourism grounds",
      "Family-friendly activities",
      "Easy weekend day trip"
    ],
    "info": {
      "location": "Near Gondia town, Maharashtra",
      "distance": "~15 km from Gondia",
      "bestTime": "October to March",
      "timings": "9:00 AM – 6:00 PM",
      "entryFee": "₹50–100 (approx.)",
      "duration": "2–3 hours"
    },
    "thingsToDo": [
      "Family outings and picnics",
      "Farm and garden walks",
      "Group activities and games"
    ],
    "tips": [
      "Weekdays are noticeably quieter than weekends here."
    ]
  },
  {
    "slug": "malay-farms",
    "category": "funparks",
    "name": "Malay Farms",
    "tagline": "Natural beauty, adventure activities and a relaxing atmosphere",
    "heroImg": "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A farm-resort style getaway known for its greenery and light adventure activities, ideal for a family day out.",
    "description": [
      "Malay Farms blends agro-tourism with light adventure activities — think open lawns, farm walks and simple outdoor games — making it a comfortable choice for families and larger groups.",
      "The relaxed, green setting is the main draw here rather than any single big attraction, so it works well as an unhurried half-day stop."
    ],
    "highlights": [
      "Farm-resort setting",
      "Light adventure and outdoor activities",
      "Good for families and groups",
      "Relaxed, green atmosphere"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~20 km from Gondia",
      "bestTime": "October to March",
      "timings": "9:00 AM – 6:00 PM",
      "entryFee": "₹100 (approx.)",
      "duration": "2–4 hours"
    },
    "thingsToDo": [
      "Farm walks",
      "Outdoor games",
      "Group picnics"
    ],
    "tips": [
      "Good option for a group outing that mixes food, greenery and light activity."
    ]
  },
  {
    "slug": "flamingo-water-park",
    "category": "funparks",
    "name": "Flamingo Water Park",
    "tagline": "Exciting water slides, pools and fun rides",
    "heroImg": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A favourite weekend water park destination near Gondia, popular with families and groups looking to cool off.",
    "description": [
      "Flamingo Water Park is one of the go-to spots when Gondia residents want a splash-and-slide day out — multiple pools and water slides cater to both kids and adults.",
      "It gets busy on weekends and during the hotter months, so arriving early makes for a smoother experience."
    ],
    "highlights": [
      "Multiple water slides and pools",
      "Popular weekend family destination",
      "Rides for both kids and adults",
      "Food and seating areas on site"
    ],
    "info": {
      "location": "Near Gondia, Maharashtra",
      "distance": "~20 km from Gondia",
      "bestTime": "March to June (summer)",
      "timings": "10:00 AM – 6:00 PM",
      "entryFee": "₹300–500 (approx.)",
      "duration": "3–5 hours"
    },
    "thingsToDo": [
      "Water slides",
      "Wave and splash pools",
      "Family swim sessions"
    ],
    "tips": [
      "Arrive early on weekends to avoid queues at the main slides.",
      "Carry a spare set of clothes and swimwear essentials."
    ]
  },
  {
    "slug": "kohmara-aqua-adventure-water-park",
    "category": "funparks",
    "name": "Kohmara Aqua Adventure Water Park",
    "tagline": "Pools, slides and adventure activities for family and friends",
    "heroImg": "/uploads/seed/itiadoh.webp",
    "gallery": [
      "/uploads/seed/itiadoh.webp",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A well-regarded water park and resort combination, popular for both day visits and short getaways.",
    "description": [
      "Kohmara Aqua Adventure combines a water park with resort-style amenities, so visitors can pair pool time with a proper meal break or even an overnight stay.",
      "It’s a solid choice for friend groups and families wanting more than just a quick splash — expect a slightly more resort-like pace than the district’s smaller water parks."
    ],
    "highlights": [
      "Water park + resort combination",
      "Good for day visits or overnight stays",
      "Multiple pools and slides",
      "On-site dining options"
    ],
    "info": {
      "location": "Kohmara, Gondia district",
      "distance": "~25 km from Gondia",
      "bestTime": "March to June",
      "timings": "10:00 AM – 6:30 PM",
      "entryFee": "₹400–600 (approx.)",
      "duration": "4–6 hours"
    },
    "thingsToDo": [
      "Water slides and pools",
      "Resort dining",
      "Overnight stay option"
    ],
    "tips": [
      "Check ahead for combo day-visit + meal packages."
    ]
  },
  {
    "slug": "aqua-village-water-park-resort",
    "category": "funparks",
    "name": "Aqua Village Water Park & Resort",
    "tagline": "Thrilling slides, pools and adventure activities",
    "heroImg": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "One of the most popular water parks near Gondia — a perfect family and friends destination with thrilling slides and pools.",
    "description": [
      "Aqua Village Water Park & Resort is regularly named among the top water park destinations near Gondia, offering a full lineup of body slides, wave pools and family-friendly attractions.",
      "The resort side means visitors can extend a pool day into a longer stay, with dining and accommodation available on the same premises."
    ],
    "highlights": [
      "One of the most popular water parks near Gondia",
      "Wide range of body slides and pools",
      "On-site resort accommodation",
      "Great for families, friends and group outings"
    ],
    "info": {
      "location": "Gondia district, Maharashtra",
      "distance": "~22 km from Gondia",
      "bestTime": "March to June",
      "timings": "10:00 AM – 6:30 PM",
      "entryFee": "₹400–700 (approx.)",
      "duration": "4–6 hours"
    },
    "thingsToDo": [
      "Body slides and wave pools",
      "Family and kids’ pool zones",
      "Resort stay and dining"
    ],
    "tips": [
      "Book ahead on weekends and holidays — it’s one of the busiest parks in the district.",
      "Combo tickets covering park entry plus meals are usually the best value."
    ]
  }
];

const HOTELS = [
  {
    "slug": "hotel-green-park",
    "name": "Hotel Green Park",
    "tagline": "Comfortable, modern rooms right in town",
    "heroImg": "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/hotel-embedded-1.jpg"
    ],
    "summary": "Comfortable rooms with modern facilities and free WiFi, a short walk from Gondia’s main market.",
    "description": [
      "Hotel Green Park is a dependable mid-range pick for travellers who want to be close to the action in Gondia town. Rooms are simply furnished but well kept, with the essentials covered — clean linen, hot water and reliable WiFi throughout.",
      "Its central location makes it an easy base for day trips to nearby waterfalls and wildlife sanctuaries, with the railway station and bus stand both a short auto-ride away."
    ],
    "amenities": [
      "Free WiFi",
      "Air Conditioning",
      "24-hour Front Desk",
      "Room Service",
      "Power Backup",
      "Parking"
    ],
    "priceRange": "₹2,000",
    "priceUnit": "per night",
    "rating": 4.1,
    "reviewCount": 128,
    "info": {
      "address": "Station Road, near Gondia Market, Gondia",
      "distance": "~1.5 km from Gondia Railway Station",
      "phone": "+91 98230 11223",
      "email": "reservations@hotelgreenparkgondia.in",
      "checkIn": "12:00 PM",
      "checkOut": "10:00 AM",
      "roomTypes": "Standard, Deluxe"
    }
  },
  {
    "slug": "hotel-royal-palace",
    "name": "Hotel Royal Palace",
    "tagline": "Luxury stay with in-house dining",
    "heroImg": "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80",
    "gallery": [
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/hotel-embedded-2.jpg"
    ],
    "summary": "Luxury accommodation with an in-house restaurant and dedicated parking, popular with business travellers.",
    "description": [
      "Hotel Royal Palace positions itself as Gondia’s upscale option — spacious rooms, a full-service restaurant and banquet space that regularly hosts local weddings and conferences.",
      "The higher room categories come with city-facing balconies, and the in-house restaurant serves both regional Maharashtrian thalis and North Indian favourites, which makes it a comfortable choice for longer stays."
    ],
    "amenities": [
      "Free WiFi",
      "In-house Restaurant",
      "Banquet Hall",
      "Air Conditioning",
      "Elevator",
      "Dedicated Parking"
    ],
    "priceRange": "₹2,500",
    "priceUnit": "per night",
    "rating": 4.4,
    "reviewCount": 203,
    "info": {
      "address": "Civil Lines, Gondia",
      "distance": "~2 km from Gondia Railway Station",
      "phone": "+91 98230 44556",
      "email": "stay@royalpalacegondia.in",
      "checkIn": "12:00 PM",
      "checkOut": "11:00 AM",
      "roomTypes": "Deluxe, Executive Suite"
    }
  },
  {
    "slug": "hotel-city-inn",
    "name": "Hotel City Inn",
    "tagline": "Budget-friendly stay near the railway station",
    "heroImg": "/uploads/seed/hotel-embedded-1.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-1.jpg",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A no-frills, budget-friendly stay just steps from the railway station — ideal for overnight halts.",
    "description": [
      "Hotel City Inn is built for travellers passing through — quick check-in, clean basic rooms, and a location you genuinely can’t beat if you’re catching an early train.",
      "It won’t win style points, but for a single night’s halt before heading out to the waterfalls or wildlife sanctuaries, it does the job reliably and affordably."
    ],
    "amenities": [
      "Free WiFi",
      "24-hour Check-in",
      "Power Backup",
      "TV",
      "Luggage Storage"
    ],
    "priceRange": "₹1,500",
    "priceUnit": "per night",
    "rating": 3.7,
    "reviewCount": 64,
    "info": {
      "address": "Opposite Gondia Railway Station, Gondia",
      "distance": "~200 m from Gondia Railway Station",
      "phone": "+91 98230 77889",
      "email": "bookings@cityinngondia.in",
      "checkIn": "11:00 AM",
      "checkOut": "9:00 AM",
      "roomTypes": "Standard"
    }
  },
  {
    "slug": "hotel-lake-view",
    "name": "Hotel Lake View",
    "tagline": "Scenic surroundings with spacious rooms",
    "heroImg": "/uploads/seed/hotel-embedded-2.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-2.jpg",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
      "/uploads/seed/hotel-embedded-3.jpg"
    ],
    "summary": "Scenic lakeside surroundings and spacious rooms make this a favourite for a relaxed weekend stay.",
    "description": [
      "Set a little outside the town centre, Hotel Lake View trades big-city convenience for open views and quiet — many rooms look out over a small local lake, especially pretty at sunrise.",
      "It’s a popular choice for families looking to unwind after a day of sightseeing, with wide lawns for kids to run around and a slower pace overall."
    ],
    "amenities": [
      "Free WiFi",
      "Lake View Rooms",
      "Garden & Lawn",
      "Air Conditioning",
      "Parking",
      "Restaurant"
    ],
    "priceRange": "₹2,800",
    "priceUnit": "per night",
    "rating": 4.3,
    "reviewCount": 91,
    "info": {
      "address": "Near Chulhad Lake, Gondia outskirts",
      "distance": "~8 km from Gondia town",
      "phone": "+91 98230 33445",
      "email": "info@lakeviewgondia.in",
      "checkIn": "1:00 PM",
      "checkOut": "11:00 AM",
      "roomTypes": "Deluxe, Lake-facing Suite"
    }
  },
  {
    "slug": "hotel-sunrise",
    "name": "Hotel Sunrise",
    "tagline": "Clean, comfortable stay for families",
    "heroImg": "/uploads/seed/hotel-embedded-3.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-3.jpg",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A clean and comfortable stay geared toward families, with connecting rooms available on request.",
    "description": [
      "Hotel Sunrise keeps things simple and family-friendly — connecting rooms on request, a kids-eat-free arrangement at the attached diner, and staff used to accommodating larger groups.",
      "It sits close to the local bus stand, which makes it a convenient stopover for families travelling onward to Navegaon or Nagzira."
    ],
    "amenities": [
      "Free WiFi",
      "Family Rooms",
      "Air Conditioning",
      "In-house Dining",
      "Parking"
    ],
    "priceRange": "₹1,800",
    "priceUnit": "per night",
    "rating": 4,
    "reviewCount": 77,
    "info": {
      "address": "Near Central Bus Stand, Gondia",
      "distance": "~1 km from Gondia Bus Stand",
      "phone": "+91 98230 55667",
      "email": "hello@hotelsunrisegondia.in",
      "checkIn": "12:00 PM",
      "checkOut": "10:00 AM",
      "roomTypes": "Standard, Family Room"
    }
  },
  {
    "slug": "hotel-woodland",
    "name": "Hotel Woodland",
    "tagline": "Nature-inspired resort with a peaceful atmosphere",
    "heroImg": "/uploads/seed/hotel-embedded-4.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-4.jpg",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "A nature-inspired resort on the edge of town, built around a peaceful, green atmosphere.",
    "description": [
      "Hotel Woodland leans into Gondia’s forest surroundings — wood-panelled interiors, tree-lined pathways between blocks, and rooms designed to feel like a retreat rather than a transit stop.",
      "It works well as a base for wildlife enthusiasts heading toward Nagzira or Navegaon, with the resort itself doubling as a quiet place to decompress after a safari."
    ],
    "amenities": [
      "Free WiFi",
      "Garden & Nature Trails",
      "Bonfire Area",
      "Restaurant",
      "Parking",
      "Air Conditioning"
    ],
    "priceRange": "₹3,000",
    "priceUnit": "per night",
    "rating": 4.5,
    "reviewCount": 112,
    "info": {
      "address": "Salekasa Road, Gondia outskirts",
      "distance": "~14 km from Gondia town",
      "phone": "+91 98230 88990",
      "email": "stay@hotelwoodlandgondia.in",
      "checkIn": "1:00 PM",
      "checkOut": "11:00 AM",
      "roomTypes": "Cottage, Deluxe Room"
    }
  },
  {
    "slug": "hotel-grand-sita",
    "name": "Hotel Grand Sita",
    "tagline": "Affordable rooms with the essential facilities",
    "heroImg": "/uploads/seed/hotel-embedded-5.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-5.jpg",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "Affordable rooms covering the essentials, a solid pick for travellers watching their budget.",
    "description": [
      "Hotel Grand Sita keeps its pricing straightforward and its facilities functional — clean rooms, dependable AC, and a location central enough to reach most of Gondia town on foot.",
      "It’s a regular choice for solo travellers and small groups who’d rather spend their budget on the trip itself than on the room."
    ],
    "amenities": [
      "Free WiFi",
      "Air Conditioning",
      "TV",
      "Power Backup",
      "Parking"
    ],
    "priceRange": "₹1,700",
    "priceUnit": "per night",
    "rating": 3.9,
    "reviewCount": 58,
    "info": {
      "address": "Main Road, Gondia town",
      "distance": "~2.5 km from Gondia Railway Station",
      "phone": "+91 98230 22114",
      "email": "contact@grandsitagondia.in",
      "checkIn": "12:00 PM",
      "checkOut": "10:00 AM",
      "roomTypes": "Standard, Deluxe"
    }
  },
  {
    "slug": "hotel-lavish-inn",
    "name": "Hotel Lavish Inn",
    "tagline": "Premium rooms and attentive service",
    "heroImg": "/uploads/seed/hotel-embedded-6.jpg",
    "gallery": [
      "/uploads/seed/hotel-embedded-6.jpg",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80"
    ],
    "summary": "Premium rooms, an attentive front desk and quality service for those who want a step up in comfort.",
    "description": [
      "Hotel Lavish Inn is the newest of Gondia’s premium stays, with a small pool, a lounge-style lobby and a front desk team known locally for going out of their way to help with travel planning.",
      "Rooms run larger than the town average, and the higher categories include a small work desk, making it a reasonable pick for business travellers as well as tourists."
    ],
    "amenities": [
      "Free WiFi",
      "Swimming Pool",
      "Lounge",
      "Air Conditioning",
      "Room Service",
      "Elevator",
      "Parking"
    ],
    "priceRange": "₹3,200",
    "priceUnit": "per night",
    "rating": 4.6,
    "reviewCount": 145,
    "info": {
      "address": "MG Road, Gondia",
      "distance": "~3 km from Gondia Railway Station",
      "phone": "+91 98230 99001",
      "email": "reservations@lavishinngondia.in",
      "checkIn": "1:00 PM",
      "checkOut": "11:00 AM",
      "roomTypes": "Deluxe, Premium Suite"
    }
  }
];

const EVENTS = [
  {
    "slug": "new-year-party-jalaram-lawns",
    "title": "New Year Party at Jalaram Lawns",
    "category": "celebration",
    "posterImg": "/uploads/seed/hotel-embedded-1.jpg",
    "startDate": new Date("2026-12-31T00:00:00+05:30"),
    "endDate": new Date("2026-12-31T23:59:59+05:30"),
    "startTime": "8:00 PM",
    "endTime": "12:30 AM",
    "location": "Jalaram Lawns, Gondia, Maharashtra",
    "shortDescription": "Demo event listing for a New Year's Eve celebration at Jalaram Lawns in Gondia with music, lighting, and festive dining.",
    "description": [
      "This is a sample/demo event listing created to showcase how upcoming events appear on the Gondia Tourism Events portal.",
      "Scheduled for New Year's Eve at Jalaram Lawns in Gondia, the layout demonstrates event date tracking, automatic Ongoing/Upcoming/Completed status calculation, venue details, and full Admin Panel management."
    ],
    "highlights": [
      "Sample / Demo Event for testing & preview",
      "Automatic status updates based on IST event dates",
      "Editable or removable anytime via the /admin panel"
    ],
    "organizer": "Demo Event Listing (Manage via Admin Panel)",
    "entryInfo": "Demo Listing — Check with venue for actual passes",
    "isSample": true
  }
];

async function seed() {
  await connectDB();

  let placesCreated = 0;
  let placesUpdated = 0;
  for (const place of PLACES) {
    const result = await Place.findOneAndUpdate(
      { slug: place.slug },
      { $set: place },
      { upsert: true, new: true, setDefaultsOnInsert: true, rawResult: true }
    );
    if (result.lastErrorObject?.updatedExisting) {
      placesUpdated += 1;
    } else {
      placesCreated += 1;
    }
  }

  let hotelsCreated = 0;
  let hotelsUpdated = 0;
  for (const hotel of HOTELS) {
    const result = await Hotel.findOneAndUpdate(
      { slug: hotel.slug },
      { $set: hotel },
      { upsert: true, new: true, setDefaultsOnInsert: true, rawResult: true }
    );
    if (result.lastErrorObject?.updatedExisting) {
      hotelsUpdated += 1;
    } else {
      hotelsCreated += 1;
    }
  }

  let eventsCreated = 0;
  let eventsUpdated = 0;
  for (const event of EVENTS) {
    const result = await Event.findOneAndUpdate(
      { slug: event.slug },
      { $set: event },
      { upsert: true, new: true, setDefaultsOnInsert: true, rawResult: true }
    );
    if (result.lastErrorObject?.updatedExisting) {
      eventsUpdated += 1;
    } else {
      eventsCreated += 1;
    }
  }

  console.log(`Places: ${placesCreated} created, ${placesUpdated} updated (${PLACES.length} total).`);
  console.log(`Hotels: ${hotelsCreated} created, ${hotelsUpdated} updated (${HOTELS.length} total).`);
  console.log(`Events: ${eventsCreated} created, ${eventsUpdated} updated (${EVENTS.length} total).`);
  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
