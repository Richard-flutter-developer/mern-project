/**
 * Master Database of Paint Color Shades across ALL Famous Brands
 * Comprehensive Master Directory Covering 12 Legendary Paint Manufacturers:
 * 1. Asian Paints (Royale Luxury, Apex Ultima, Royale Play, Apcolite, Tractor)
 * 2. Berger Paints (Silk Glamor, Easy Clean, WeatherCoat Long Life, Luxol Enamels)
 * 3. Kansai Nerolac (Impressions Eco Clean, Beauty Gold, Excel Mica Marble)
 * 4. Dulux / AkzoNobel (Velvet Touch Diamond Glo, Weathershield, Promise, Aquatech)
 * 5. Birla Opus (Calista Luxury, Style Sheen, One Emulsion, Prime Exterior)
 * 6. Nippon Paint (Spotless Nxt Anti-Bacterial, Weatherbond Pro, Breeze)
 * 7. Indigo Paints (Metallic Emulsion, Dirtproof Exterior, Bright Ceiling)
 * 8. JSW Paints (Halo Luxury Interior, Aurus Luxury Exterior, Pixa Silk, I-Wash)
 * 9. British Paints (Shinghar Luxury Emulsion, Expa Cool, 24 Carat Enamels)
 * 10. Shalimar Paints (Signature Luxury, Superlac Premium, Weather Pro)
 * 11. Sherwin-Williams (Naval, Alabaster, Agreeable Gray, Evergreen Fog, Urbane Bronze)
 * 12. Benjamin Moore (White Dove, Hale Navy, Chantilly Lace, Revere Pewter, Chelsea Gray)
 */

export const SHADE_CATEGORIES = [
  {
    "id": "all",
    "label": "All Categories"
  },
  {
    "id": "royale_interior",
    "label": "Luxury Interior Emulsions"
  },
  {
    "id": "apex_exterior",
    "label": "Weatherproof Exterior Facades"
  },
  {
    "id": "textures",
    "label": "Designer Textures & Metallics"
  },
  {
    "id": "wood_metal",
    "label": "Wood PU & Metal Enamels"
  },
  {
    "id": "heritage_trichy",
    "label": "South Indian Heritage Tones"
  }
];

export const PAINT_BRANDS = [
  "All Brands",
  "Asian Paints",
  "Berger Paints",
  "Kansai Nerolac",
  "Dulux",
  "Birla Opus",
  "Nippon Paint",
  "Indigo Paints",
  "JSW Paints",
  "British Paints",
  "Shalimar Paints",
  "Sherwin-Williams",
  "Benjamin Moore"
];

export const COLOR_FAMILIES = [
  "All Families",
  "Whites & Creams",
  "Beiges & Earth",
  "Royal Blues & Cyan",
  "Greens & Sages",
  "Terracottas & Reds",
  "Yellows & Ambers",
  "Greys & Charcoals",
  "Purples & Lavenders",
  "Textures & Metallics",
  "Wood & Enamel"
];

export const BRAND_DIRECTORY = [
  {
    "name": "Asian Paints",
    "country": "India",
    "tagline": "Har Ghar Kuch Kehta Hai — India’s #1 Coating Pioneer",
    "established": 1942,
    "badge": "India Market Leader",
    "primaryProducts": [
      "Royale Luxury",
      "Apex Ultima",
      "Royale Play",
      "Tractor Emulsion",
      "Apcolite"
    ]
  },
  {
    "name": "Berger Paints",
    "country": "India",
    "tagline": "Paint Your Imagination — Silk Glamor & WeatherCoat Leaders",
    "established": 1923,
    "badge": "Silk & WeatherCoat Pioneer",
    "primaryProducts": [
      "Silk Glamor",
      "WeatherCoat Long Life",
      "Easy Clean",
      "Luxol High Gloss",
      "Bison"
    ]
  },
  {
    "name": "Kansai Nerolac",
    "country": "Japan / India",
    "tagline": "Colours that Care — Japanese Technology & Eco-Clean Formulas",
    "established": 1920,
    "badge": "Eco Clean & Low-VOC",
    "primaryProducts": [
      "Impressions Eco Clean",
      "Beauty Gold",
      "Excel Mica Marble",
      "Suraksha Plus"
    ]
  },
  {
    "name": "Dulux",
    "country": "AkzoNobel (UK / Global)",
    "tagline": "Let’s Colour — Diamond Glo Velvet & Weathershield Powerflexx",
    "established": 1931,
    "badge": "AkzoNobel British Heritage",
    "primaryProducts": [
      "Velvet Touch",
      "Weathershield",
      "Promise Interior",
      "SuperCover",
      "Aquatech"
    ]
  },
  {
    "name": "Birla Opus",
    "country": "Aditya Birla Group (India)",
    "tagline": "Make Life Beautiful — Next-Gen High Sheen Luxury Coatings",
    "established": 2024,
    "badge": "Ultra-Luxury New Gen",
    "primaryProducts": [
      "Calista Luxury",
      "Style Sheen",
      "One Emulsion",
      "Prime Exterior"
    ]
  },
  {
    "name": "Nippon Paint",
    "country": "Japan",
    "tagline": "Inspired by You — Asia’s #1 Anti-Bacterial & Weatherbond Tech",
    "established": 1881,
    "badge": "Asia #1 & Anti-Bacterial",
    "primaryProducts": [
      "Spotless Nxt",
      "Weatherbond Pro",
      "Breeze",
      "Satin Globe",
      "Sumo Xtra"
    ]
  },
  {
    "name": "Indigo Paints",
    "country": "India",
    "tagline": "Be Surprise-Ready — India’s First Metallic & Ceiling Pioneers",
    "established": 2000,
    "badge": "Specialty Metallics",
    "primaryProducts": [
      "Metallic Emulsion",
      "Dirtproof & Waterproof Exterior",
      "Bright Ceiling Coat",
      "Floor Coat"
    ]
  },
  {
    "name": "JSW Paints",
    "country": "JSW Group (India)",
    "tagline": "Think Beautiful. Every Colour One Price — GreenPro Certified",
    "established": 2019,
    "badge": "Any Colour One Price",
    "primaryProducts": [
      "Halo Luxury Interior",
      "Aurus Luxury Exterior",
      "Pixa Silk",
      "I-Wash Anti-Stain"
    ]
  },
  {
    "name": "British Paints",
    "country": "India / UK Heritage",
    "tagline": "Rang Gungunaye — 75+ Years Heritage Quality Emulsions",
    "established": 1947,
    "badge": "Legacy 1947 Brand",
    "primaryProducts": [
      "Shinghar Luxury",
      "Expa Cool Weatherproof",
      "Glamour Advanced",
      "24 Carat Enamel"
    ]
  },
  {
    "name": "Shalimar Paints",
    "country": "India (Howrah)",
    "tagline": "India’s First Paint Company Est. 1902 — Iconic Heritage",
    "established": 1902,
    "badge": "India’s 1st Paint Co (1902)",
    "primaryProducts": [
      "Signature Luxury",
      "Superlac Premium",
      "Weather Pro",
      "Hero Emulsion"
    ]
  },
  {
    "name": "Sherwin-Williams",
    "country": "USA (Global)",
    "tagline": "Cover The Earth — The World Architectural Standard",
    "established": 1866,
    "badge": "Global Architectural Spec",
    "primaryProducts": [
      "Emerald Interior/Exterior",
      "Duration Home",
      "SuperPaint",
      "Cashmere"
    ]
  },
  {
    "name": "Benjamin Moore",
    "country": "USA (Global)",
    "tagline": "Paint with the Best — Global Interior Designer Benchmark",
    "established": 1883,
    "badge": "World Designer Benchmark",
    "primaryProducts": [
      "Aura Interior",
      "Regal Select",
      "ben Interior",
      "Advance Satin"
    ]
  }
];

export const WALL_FINISHES = [
  {
    "id": "matte",
    "name": "Ultra Matte",
    "sheenPercent": 3,
    "desc": "Zero reflection, hides wall imperfections and uneven plaster."
  },
  {
    "id": "eggshell",
    "name": "Soft Eggshell",
    "sheenPercent": 18,
    "desc": "Velvety subtle luster, elegant for living halls and master bedrooms."
  },
  {
    "id": "satin",
    "name": "Pearl Satin",
    "sheenPercent": 35,
    "desc": "Silky smooth sheen, highly washable and durable for corridors."
  },
  {
    "id": "semi_gloss",
    "name": "Semi-Gloss",
    "sheenPercent": 55,
    "desc": "Radiant sheen reflecting cove lighting, water-resistant for bathrooms/kitchens."
  },
  {
    "id": "high_gloss",
    "name": "Mirror High Gloss",
    "sheenPercent": 85,
    "desc": "Ultra-glossy reflective finish for teak doors, metal grilles, and feature pillars."
  },
  {
    "id": "metallic",
    "name": "Metallic Mica Shimmer",
    "sheenPercent": 92,
    "desc": "Light-catching mica micro-flakes for luxury TV unit backdrops."
  }
];

export const DESIGNER_TEXTURES = [
  {
    "id": "smooth",
    "name": "Smooth Emulsion",
    "cssPattern": "none",
    "label": "Clean Architectural Flat"
  },
  {
    "id": "stucco",
    "name": "Venetian Stucco Marble",
    "cssPattern": "radial-gradient(circle, rgba(255,255,255,0.15) 10%, transparent 60%)",
    "label": "Italian Polished Marble"
  },
  {
    "id": "dune",
    "name": "Safari Dune Sand",
    "cssPattern": "repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 2px, transparent 2px, transparent 4px)",
    "label": "Desert Sand Grain"
  },
  {
    "id": "metallic_glaze",
    "name": "Crosshatch Glaze",
    "cssPattern": "linear-gradient(45deg, rgba(255,255,255,0.12) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.12) 25%, transparent 25%)",
    "label": "Dual-Tone Metallic Trowel"
  },
  {
    "id": "concrete",
    "name": "Brushed Raw Concrete",
    "cssPattern": "repeating-linear-gradient(90deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 3px, transparent 3px, transparent 7px)",
    "label": "Industrial Brutalist Slate"
  },
  {
    "id": "chettinad_lime",
    "name": "Chettinad Egg-Lime Plaster",
    "cssPattern": "radial-gradient(ellipse at top left, rgba(255,255,255,0.2) 0%, transparent 70%)",
    "label": "Heritage South Indian High Gloss"
  }
];

export const CURATED_DESIGNER_PRESETS = [
  {
    "id": "thillai_royal",
    "name": "Thillai Nagar Royal Luxury",
    "tagline": "Deep navy accent with warm ivory walls and rich teak woodwork",
    "roomType": "living",
    "brand": "Asian Paints",
    "palette": {
      "accentWall": {
        "name": "Royal Regalia",
        "code": "7246",
        "hex": "#1B365D",
        "brand": "Asian Paints",
        "lrv": 12
      },
      "mainWall": {
        "name": "Morning Glory",
        "code": "L152",
        "hex": "#F7F6EE",
        "brand": "Asian Paints",
        "lrv": 86
      },
      "ceiling": {
        "name": "Casablanca Cream",
        "code": "0942",
        "hex": "#FAF9F6",
        "brand": "Asian Paints",
        "lrv": 82
      },
      "trim": {
        "name": "Teak Gold Varnish",
        "code": "WD-01",
        "hex": "#8C5A2B",
        "brand": "Asian Paints",
        "lrv": 19
      }
    }
  },
  {
    "id": "srirangam_heritage",
    "name": "Srirangam Temple Heritage",
    "tagline": "Traditional bottle green focal wall paired with sandalwood warmth",
    "roomType": "pooja",
    "brand": "Asian Paints",
    "palette": {
      "accentWall": {
        "name": "Srirangam Temple Green",
        "code": "7612",
        "hex": "#264E36",
        "brand": "Asian Paints",
        "lrv": 14
      },
      "mainWall": {
        "name": "Sandalwood Touch",
        "code": "0321",
        "hex": "#DECCA6",
        "brand": "Asian Paints",
        "lrv": 62
      },
      "ceiling": {
        "name": "Vanilla Mist",
        "code": "0765",
        "hex": "#F2EBD9",
        "brand": "Asian Paints",
        "lrv": 80
      },
      "trim": {
        "name": "Deep Walnut Satin",
        "code": "WD-02",
        "hex": "#4A2E18",
        "brand": "Asian Paints",
        "lrv": 10
      }
    }
  },
  {
    "id": "nerolac_zen",
    "name": "Nerolac Botanical Serenity",
    "tagline": "Calming sage green with soft porcelain mist and natural walnut",
    "roomType": "bedroom",
    "brand": "Kansai Nerolac",
    "palette": {
      "accentWall": {
        "name": "Jade Whisper",
        "code": "NER-2431",
        "hex": "#4A6B53",
        "brand": "Kansai Nerolac",
        "lrv": 21
      },
      "mainWall": {
        "name": "Porcelain White",
        "code": "NER-0104",
        "hex": "#F5F5ED",
        "brand": "Kansai Nerolac",
        "lrv": 85
      },
      "ceiling": {
        "name": "Snow Bloom",
        "code": "NER-0101",
        "hex": "#FAFAFA",
        "brand": "Kansai Nerolac",
        "lrv": 92
      },
      "trim": {
        "name": "Teak Gold Varnish",
        "code": "WD-01",
        "hex": "#8C5A2B",
        "brand": "Asian Paints",
        "lrv": 19
      }
    }
  },
  {
    "id": "dulux_monochrome",
    "name": "Dulux Contemporary Slate",
    "tagline": "High-contrast urban monochrome with velvet touch sheen",
    "roomType": "bedroom",
    "brand": "Dulux",
    "palette": {
      "accentWall": {
        "name": "Velvet Midnight",
        "code": "DL-742",
        "hex": "#222B38",
        "brand": "Dulux",
        "lrv": 9
      },
      "mainWall": {
        "name": "Pearl Mist",
        "code": "DL-019",
        "hex": "#E6E9ED",
        "brand": "Dulux",
        "lrv": 79
      },
      "ceiling": {
        "name": "Brilliant Diamond",
        "code": "DL-001",
        "hex": "#FFFFFF",
        "brand": "Dulux",
        "lrv": 96
      },
      "trim": {
        "name": "Smoked Iron Enamel",
        "code": "EN-15",
        "hex": "#343A40",
        "brand": "Asian Paints",
        "lrv": 11
      }
    }
  },
  {
    "id": "berger_silk_terracotta",
    "name": "Berger Glamor Courtyard",
    "tagline": "Rich spice terracotta with Tuscan golden sands for sunny halls",
    "roomType": "living",
    "brand": "Berger Paints",
    "palette": {
      "accentWall": {
        "name": "Spice Market",
        "code": "BG-R11",
        "hex": "#9B443B",
        "brand": "Berger Paints",
        "lrv": 23
      },
      "mainWall": {
        "name": "Tuscan Sun",
        "code": "BG-304",
        "hex": "#E0C89F",
        "brand": "Berger Paints",
        "lrv": 59
      },
      "ceiling": {
        "name": "Whispering White",
        "code": "BG-102",
        "hex": "#FAF9F6",
        "brand": "Berger Paints",
        "lrv": 91
      },
      "trim": {
        "name": "Rosewood Heritage",
        "code": "WD-03",
        "hex": "#3B1E12",
        "brand": "Asian Paints",
        "lrv": 7
      }
    }
  },
  {
    "id": "rockfort_exterior",
    "name": "Rockfort Modern Villa Facade",
    "tagline": "Apex Ultima exterior protek: UV-resistant granite and sandstone",
    "roomType": "exterior",
    "brand": "Asian Paints",
    "palette": {
      "accentWall": {
        "name": "Trichy Rockfort Granite",
        "code": "X101",
        "hex": "#636872",
        "brand": "Asian Paints",
        "lrv": 26
      },
      "mainWall": {
        "name": "Cantonment Sandstone",
        "code": "X124",
        "hex": "#D1BA9C",
        "brand": "Asian Paints",
        "lrv": 55
      },
      "ceiling": {
        "name": "Monsoon Cloud Ash",
        "code": "X208",
        "hex": "#A4ADB6",
        "brand": "Asian Paints",
        "lrv": 51
      },
      "trim": {
        "name": "Basalt Charcoal Protek",
        "code": "X310",
        "hex": "#36393E",
        "brand": "Asian Paints",
        "lrv": 12
      }
    }
  },
  {
    "id": "sherwin_hale_navy",
    "name": "Sherwin Designer Coastal",
    "tagline": "World-renowned architectural deep coastal navy with crisp alabaster",
    "roomType": "living",
    "brand": "Sherwin-Williams",
    "palette": {
      "accentWall": {
        "name": "Naval Blue",
        "code": "SW-6244",
        "hex": "#1B2E3D",
        "brand": "Sherwin-Williams",
        "lrv": 10
      },
      "mainWall": {
        "name": "Alabaster White",
        "code": "SW-7008",
        "hex": "#F2EDE4",
        "brand": "Sherwin-Williams",
        "lrv": 82
      },
      "ceiling": {
        "name": "Pure White",
        "code": "SW-7005",
        "hex": "#EDECE6",
        "brand": "Sherwin-Williams",
        "lrv": 84
      },
      "trim": {
        "name": "Deep Walnut Satin",
        "code": "WD-02",
        "hex": "#4A2E18",
        "brand": "Asian Paints",
        "lrv": 10
      }
    }
  },
  {
    "id": "birla_modern_luxe",
    "name": "Birla Opus Elite Villa",
    "tagline": "Graphite elegance with chiffon whisper and metallic champagne",
    "roomType": "living",
    "brand": "Birla Opus",
    "palette": {
      "accentWall": {
        "name": "Graphite Elegance",
        "code": "BO-G05",
        "hex": "#373B41",
        "brand": "Birla Opus",
        "lrv": 13
      },
      "mainWall": {
        "name": "Chiffon Whisper",
        "code": "BO-W01",
        "hex": "#F8F6F0",
        "brand": "Birla Opus",
        "lrv": 88
      },
      "ceiling": {
        "name": "Pure Silk White",
        "code": "BO-W03",
        "hex": "#FFFFFF",
        "brand": "Birla Opus",
        "lrv": 95
      },
      "trim": {
        "name": "Teak Gold Varnish",
        "code": "WD-01",
        "hex": "#8C5A2B",
        "brand": "Asian Paints",
        "lrv": 19
      }
    }
  },
  {
    "id": "jsw_eco_sanctuary",
    "name": "JSW Halo Eco Sanctuary",
    "tagline": "GreenPro certified mystic ocean accent with serene white lily and cashmere silk walls",
    "roomType": "living",
    "brand": "JSW Paints",
    "palette": {
      "accentWall": {
        "name": "Halo Mystic Ocean",
        "code": "JSW-H02",
        "hex": "#18476B",
        "brand": "JSW Paints",
        "lrv": 14
      },
      "mainWall": {
        "name": "Halo White Lily",
        "code": "JSW-H03",
        "hex": "#FAF9F4",
        "brand": "JSW Paints",
        "lrv": 91
      },
      "ceiling": {
        "name": "Halo White Lily",
        "code": "JSW-H03",
        "hex": "#FAF9F4",
        "brand": "JSW Paints",
        "lrv": 91
      },
      "trim": {
        "name": "Deep Walnut Satin",
        "code": "WD-02",
        "hex": "#4A2E18",
        "brand": "Asian Paints",
        "lrv": 10
      }
    }
  },
  {
    "id": "british_paints_manor",
    "name": "British Paints Heritage Manor",
    "tagline": "Colonial ivory grace with deep marine accent and 24 Carat teak woodcraft",
    "roomType": "living",
    "brand": "British Paints",
    "palette": {
      "accentWall": {
        "name": "Shinghar Deep Marine",
        "code": "BP-S04",
        "hex": "#1F3C59",
        "brand": "British Paints",
        "lrv": 13
      },
      "mainWall": {
        "name": "Shinghar Ivory Grace",
        "code": "BP-S01",
        "hex": "#F6F3E7",
        "brand": "British Paints",
        "lrv": 87
      },
      "ceiling": {
        "name": "Expa Cool Arctic White",
        "code": "BP-EC01",
        "hex": "#F8F9FA",
        "brand": "British Paints",
        "lrv": 92
      },
      "trim": {
        "name": "24 Carat Teak Brown",
        "code": "BP-24C01",
        "hex": "#5E381E",
        "brand": "British Paints",
        "lrv": 12
      }
    }
  },
  {
    "id": "shalimar_historic_palace",
    "name": "Shalimar Historic Palace",
    "tagline": "India’s 1902 heritage velvet white with royal indigo and warm biscuit undertones",
    "roomType": "living",
    "brand": "Shalimar Paints",
    "palette": {
      "accentWall": {
        "name": "Signature Royal Indigo",
        "code": "SH-02",
        "hex": "#1D3557",
        "brand": "Shalimar Paints",
        "lrv": 12
      },
      "mainWall": {
        "name": "Signature Velvet White",
        "code": "SH-01",
        "hex": "#F7F6F1",
        "brand": "Shalimar Paints",
        "lrv": 89
      },
      "ceiling": {
        "name": "Signature Velvet White",
        "code": "SH-01",
        "hex": "#F7F6F1",
        "brand": "Shalimar Paints",
        "lrv": 89
      },
      "trim": {
        "name": "Superlac Gloss Enamel Black",
        "code": "SH-12",
        "hex": "#141518",
        "brand": "Shalimar Paints",
        "lrv": 4
      }
    }
  },
  {
    "id": "benjamin_moore_classic",
    "name": "Benjamin Moore Historic Classic",
    "tagline": "World-famous White Dove and Hale Navy paired with Revere Pewter transitional greige",
    "roomType": "living",
    "brand": "Benjamin Moore",
    "palette": {
      "accentWall": {
        "name": "Hale Navy",
        "code": "BM-HC154",
        "hex": "#232D37",
        "brand": "Benjamin Moore",
        "lrv": 9
      },
      "mainWall": {
        "name": "White Dove",
        "code": "BM-OC17",
        "hex": "#EFEFEA",
        "brand": "Benjamin Moore",
        "lrv": 85
      },
      "ceiling": {
        "name": "Chantilly Lace",
        "code": "BM-OC65",
        "hex": "#F7F8F5",
        "brand": "Benjamin Moore",
        "lrv": 90
      },
      "trim": {
        "name": "Wrought Iron",
        "code": "BM-2124-10",
        "hex": "#2F3235",
        "brand": "Benjamin Moore",
        "lrv": 8
      }
    }
  },
  {
    "id": "nippon_zen_serenity",
    "name": "Nippon Japanese Zen Serenity",
    "tagline": "Spotless Nxt antibacterial pure linen with tranquil sage mist and teak woodwork",
    "roomType": "bedroom",
    "brand": "Nippon Paint",
    "palette": {
      "accentWall": {
        "name": "Spotless Sage Mist",
        "code": "NP-002",
        "hex": "#C6D2C3",
        "brand": "Nippon Paint",
        "lrv": 62
      },
      "mainWall": {
        "name": "Pure Linen",
        "code": "NP-001",
        "hex": "#FAF6EE",
        "brand": "Nippon Paint",
        "lrv": 88
      },
      "ceiling": {
        "name": "Pure Linen",
        "code": "NP-001",
        "hex": "#FAF6EE",
        "brand": "Nippon Paint",
        "lrv": 88
      },
      "trim": {
        "name": "Satin Globe Teak Enamel",
        "code": "NP-EN01",
        "hex": "#633B1D",
        "brand": "Nippon Paint",
        "lrv": 14
      }
    }
  },
  {
    "id": "sherwin_modern_organic",
    "name": "Sherwin Modern Organic Greige",
    "tagline": "Agreeable Gray walls with Evergreen Fog accent, Snowbound ceiling and Tricorn Black trim",
    "roomType": "living",
    "brand": "Sherwin-Williams",
    "palette": {
      "accentWall": {
        "name": "Evergreen Fog",
        "code": "SW-9130",
        "hex": "#969A8F",
        "brand": "Sherwin-Williams",
        "lrv": 34
      },
      "mainWall": {
        "name": "Agreeable Gray",
        "code": "SW-7029",
        "hex": "#D1CBC1",
        "brand": "Sherwin-Williams",
        "lrv": 60
      },
      "ceiling": {
        "name": "Snowbound",
        "code": "SW-7004",
        "hex": "#EDEBE6",
        "brand": "Sherwin-Williams",
        "lrv": 83
      },
      "trim": {
        "name": "Tricorn Black",
        "code": "SW-6258",
        "hex": "#1B1B1B",
        "brand": "Sherwin-Williams",
        "lrv": 3
      }
    }
  },
  {
    "id": "benjamin_moore_gentleman",
    "name": "Benjamin Moore Gentleman’s Den",
    "tagline": "Gentleman’s Gray deep blue accent with Gray Owl walls and Chantilly Lace ceiling",
    "roomType": "bedroom",
    "brand": "Benjamin Moore",
    "palette": {
      "accentWall": {
        "name": "Gentleman’s Gray",
        "code": "BM-2062-20",
        "hex": "#273F4F",
        "brand": "Benjamin Moore",
        "lrv": 11
      },
      "mainWall": {
        "name": "Gray Owl",
        "code": "BM-OC52",
        "hex": "#D4D5CE",
        "brand": "Benjamin Moore",
        "lrv": 66
      },
      "ceiling": {
        "name": "Chantilly Lace",
        "code": "BM-OC65",
        "hex": "#F7F8F5",
        "brand": "Benjamin Moore",
        "lrv": 90
      },
      "trim": {
        "name": "Black Beauty",
        "code": "BM-2112-10",
        "hex": "#232223",
        "brand": "Benjamin Moore",
        "lrv": 4
      }
    }
  },
  {
    "id": "asian_royale_emerald",
    "name": "Asian Paints Emerald Palace",
    "tagline": "Royale Emerald Forest with Cream Velvet walls and WoodTech Rosewood PU woodwork",
    "roomType": "living",
    "brand": "Asian Paints",
    "palette": {
      "accentWall": {
        "name": "Royale Emerald Forest",
        "code": "7920",
        "hex": "#16382B",
        "brand": "Asian Paints",
        "lrv": 11
      },
      "mainWall": {
        "name": "Royale Cream Velvet",
        "code": "0914",
        "hex": "#F9F5EC",
        "brand": "Asian Paints",
        "lrv": 89
      },
      "ceiling": {
        "name": "Royale Cream Velvet",
        "code": "0914",
        "hex": "#F9F5EC",
        "brand": "Asian Paints",
        "lrv": 89
      },
      "trim": {
        "name": "WoodTech Rosewood PU Gloss",
        "code": "WD-05",
        "hex": "#3D1C16",
        "brand": "Asian Paints",
        "lrv": 8
      }
    }
  },
  {
    "id": "dulux_pearl_sapphire",
    "name": "Dulux Velvet Touch Sapphire Suite",
    "tagline": "Velvet Touch Midnight Sapphire with Pearl White perimeter and Powerflexx Basalt trim",
    "roomType": "bedroom",
    "brand": "Dulux",
    "palette": {
      "accentWall": {
        "name": "Velvet Touch Midnight Sapphire",
        "code": "DX-1008",
        "hex": "#16283D",
        "brand": "Dulux",
        "lrv": 8
      },
      "mainWall": {
        "name": "Velvet Touch Pearl White",
        "code": "DX-0012",
        "hex": "#F4F5F0",
        "brand": "Dulux",
        "lrv": 89
      },
      "ceiling": {
        "name": "Velvet Touch Pearl White",
        "code": "DX-0012",
        "hex": "#F4F5F0",
        "brand": "Dulux",
        "lrv": 89
      },
      "trim": {
        "name": "Weathershield Powerflexx Basalt Stone",
        "code": "DX-7009",
        "hex": "#4F555C",
        "brand": "Dulux",
        "lrv": 19
      }
    }
  }
];

export const PAINT_SHADES = [
  {
    "code": "L152",
    "name": "Morning Glory",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F7F6EE",
    "lrv": 86,
    "finish": "Royale Luxury Matte",
    "desc": "Bestselling warm ivory, preferred for living halls and high-ceiling villas.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "0942",
    "name": "Casablanca Cream",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F4ECE1",
    "lrv": 82,
    "finish": "Royale Luxury Sheen",
    "desc": "Classic Trichy residential soft cream, reflects evening lighting beautifully.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "0765",
    "name": "Vanilla Mist",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F2EBD9",
    "lrv": 80,
    "finish": "Royale Luxury Matte",
    "desc": "Muted architectural vanilla, great pair for teak wood architraves.",
    "popularity": 93
  },
  {
    "code": "0001",
    "name": "Absolute White",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FFFFFF",
    "lrv": 95,
    "finish": "Royale Aspira Ultra Sheen",
    "desc": "Pure pristine brilliant white, ideal for bright false ceilings and modern trims.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "0956",
    "name": "Ivory Lace",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FDF7EB",
    "lrv": 87,
    "finish": "Royale Luxury Matte",
    "desc": "Subtle candlelight tint, soft on the eyes in bedrooms.",
    "popularity": 89
  },
  {
    "code": "BG-102",
    "name": "Whispering White",
    "brand": "Berger Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FAF9F6",
    "lrv": 91,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Crisp contemporary off-white with high reflectance value.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "BG-108",
    "name": "Cream Illusion",
    "brand": "Berger Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F6EFE2",
    "lrv": 84,
    "finish": "Easy Clean Luxury Emulsion",
    "desc": "Stain-resistant buttery cream ideal for family dining rooms and kitchens.",
    "popularity": 88
  },
  {
    "code": "BG-115",
    "name": "Pearl Star White",
    "brand": "Berger Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F8F7F3",
    "lrv": 89,
    "finish": "Silk Glamor High Sheen",
    "desc": "Luminous light-reflecting pearl finish for staircases and foyers.",
    "popularity": 87
  },
  {
    "code": "NER-0101",
    "name": "Snow Bloom",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FAFAFA",
    "lrv": 92,
    "finish": "Impressions Eco Clean",
    "desc": "Ultra-low VOC eco-friendly bright white, recommended for kids nurseries.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "NER-0104",
    "name": "Porcelain White",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F5F5ED",
    "lrv": 85,
    "finish": "Beauty Gold Emulsion",
    "desc": "Warm glazed porcelain off-white with velvety light dispersion.",
    "popularity": 89
  },
  {
    "code": "NER-0128",
    "name": "Chantilly Cream",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F7EEDF",
    "lrv": 83,
    "finish": "Impressions Ultra Sheen",
    "desc": "Rich whipped cream tone that balances dark hardwood furniture.",
    "popularity": 86
  },
  {
    "code": "DL-001",
    "name": "Brilliant Diamond",
    "brand": "Dulux",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FFFFFF",
    "lrv": 96,
    "finish": "Velvet Touch Platinum Glo",
    "desc": "High-purity diamond white with micro-bead light reflection.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "DL-012",
    "name": "Pearl Star",
    "brand": "Dulux",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F5F5ED",
    "lrv": 84,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Luminous pearlescent white with delicate silk reflection.",
    "popularity": 88
  },
  {
    "code": "DL-024",
    "name": "Alabaster Mist",
    "brand": "Dulux",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F1EDE4",
    "lrv": 81,
    "finish": "Promise Luxury Emulsion",
    "desc": "Durable anti-fungal off-white with classic European undertones.",
    "popularity": 85
  },
  {
    "code": "BO-W01",
    "name": "Chiffon Whisper",
    "brand": "Birla Opus",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F8F6F0",
    "lrv": 88,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "Flowing airy tone giving an expansive feeling to apartments.",
    "popularity": 90,
    "isPopular": true
  },
  {
    "code": "BO-W03",
    "name": "Pure Silk White",
    "brand": "Birla Opus",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FFFFFF",
    "lrv": 95,
    "finish": "Opus Style Sheen Emulsion",
    "desc": "Bright white with enhanced opacity for smooth ceiling plaster.",
    "popularity": 87
  },
  {
    "code": "NP-W101",
    "name": "Lily White Breeze",
    "brand": "Nippon Paint",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FAF8F4",
    "lrv": 90,
    "finish": "Spotless Nxt Anti-Bacterial",
    "desc": "Japanese stain-repellent white, easily cleans tea and crayon marks.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "IND-W01",
    "name": "Bright Ceiling White",
    "brand": "Indigo Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FDFEFE",
    "lrv": 94,
    "finish": "Bright Ceiling Coat",
    "desc": "Non-yellowing ceiling emulsion with anti-drip formulation.",
    "popularity": 86
  },
  {
    "code": "SW-7008",
    "name": "Alabaster White",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F2EDE4",
    "lrv": 82,
    "finish": "Emerald Luxury Interior",
    "desc": "Global designer favorite warm white, timelessly balanced and calm.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "SW-7005",
    "name": "Pure White",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#EDECE6",
    "lrv": 84,
    "finish": "Duration Home Matte",
    "desc": "Clean architectural neutral white without yellow or blue undertones.",
    "popularity": 95
  },
  {
    "code": "0321",
    "name": "Sandalwood Touch",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "heritage_trichy",
    "hex": "#DECCA6",
    "lrv": 62,
    "finish": "Royale Luxury Matte",
    "desc": "Rich traditional South Indian sandalwood hue, soothing for prayer rooms & bedrooms.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "0414",
    "name": "Desert Sun",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D7BC94",
    "lrv": 57,
    "finish": "Royale Luxury Sheen",
    "desc": "Golden-sand tone, widely requested in Thillai Nagar luxury apartments.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "0342",
    "name": "Raw Jute",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#CFB997",
    "lrv": 51,
    "finish": "Royale Luxury Matte",
    "desc": "Organic woven jute warmth, pairs effortlessly with indoor green plants.",
    "popularity": 89
  },
  {
    "code": "0378",
    "name": "Almond Frost",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#EAD7BA",
    "lrv": 66,
    "finish": "Royale Luxury Sheen",
    "desc": "Gentle nut-toned neutral, comforting for elderly bedrooms.",
    "popularity": 90
  },
  {
    "code": "0420",
    "name": "Golden Straw",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E4CFAB",
    "lrv": 63,
    "finish": "Royale Luxury Sheen",
    "desc": "Harvest gold undertone that lights up east-facing morning rooms.",
    "popularity": 86
  },
  {
    "code": "BG-304",
    "name": "Tuscan Sun",
    "brand": "Berger Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E0C89F",
    "lrv": 59,
    "finish": "Silk Glamor Emulsion",
    "desc": "Warm beige giving an expansive feel to compact dining rooms.",
    "popularity": 89,
    "isPopular": true
  },
  {
    "code": "BG-312",
    "name": "Sahara Dune",
    "brand": "Berger Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D5BC95",
    "lrv": 53,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Sun-drenched desert sand warmth, hides minor plaster imperfections.",
    "popularity": 86
  },
  {
    "code": "NER-0309",
    "name": "Kashmir Almond",
    "brand": "Kansai Nerolac",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E5D5B8",
    "lrv": 65,
    "finish": "Impressions Eco Clean",
    "desc": "Velvety toasted almond hue bringing cozy warmth to master suites.",
    "popularity": 88
  },
  {
    "code": "NER-0322",
    "name": "Gingerbread Warmth",
    "brand": "Kansai Nerolac",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#C8A87E",
    "lrv": 44,
    "finish": "Beauty Gold Emulsion",
    "desc": "Rich spiced neutral for traditional family halls and sitting lounges.",
    "popularity": 85
  },
  {
    "code": "DL-208",
    "name": "Butter Rum",
    "brand": "Dulux",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D8C3A5",
    "lrv": 55,
    "finish": "Velvet Touch Platinum",
    "desc": "Cozy buttery beige for sophisticated library and reading corners.",
    "popularity": 88
  },
  {
    "code": "DL-215",
    "name": "Toasted Sesame",
    "brand": "Dulux",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#C2AB89",
    "lrv": 46,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Architectural earth neutral with warm organic depth.",
    "popularity": 84
  },
  {
    "code": "BO-B02",
    "name": "Desert Mirage",
    "brand": "Birla Opus",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#DEC4A1",
    "lrv": 58,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "Modern earth beige with subtle golden shimmer.",
    "popularity": 87
  },
  {
    "code": "NP-B204",
    "name": "Warm Cashmere",
    "brand": "Nippon Paint",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E2CEB4",
    "lrv": 62,
    "finish": "Breeze Interior Emulsion",
    "desc": "Soft woven cashmere tone providing restful relaxation.",
    "popularity": 86
  },
  {
    "code": "SW-7036",
    "name": "Accessible Beige",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D1C7B7",
    "lrv": 58,
    "finish": "Emerald Luxury Interior",
    "desc": "Famous transitional greige-beige, flatters all flooring materials.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "7246",
    "name": "Royal Regalia",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1B365D",
    "lrv": 12,
    "finish": "Royale Luxury Matte",
    "desc": "Deep royal navy blue, perfect for master bedroom feature accent walls.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "1241",
    "name": "Kaveri River Mist",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "heritage_trichy",
    "hex": "#5A96A8",
    "lrv": 34,
    "finish": "Royale Luxury Sheen",
    "desc": "Cool refreshing pale aqua inspired by morning waters of the Cauvery River.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "7218",
    "name": "Midnight Oil",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#112233",
    "lrv": 8,
    "finish": "Royale Luxury Matte",
    "desc": "Near-black deep ink blue, beloved for home theater acoustic walls.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "7344",
    "name": "Moroccan Blue",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#0D698B",
    "lrv": 22,
    "finish": "Royale Luxury Sheen",
    "desc": "Vibrant Mediterranean ocean blue, pairs beautifully with white plaster arches.",
    "popularity": 91
  },
  {
    "code": "1235",
    "name": "Sea Salt Foam",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#EAF2F4",
    "lrv": 86,
    "finish": "Royale Luxury Matte",
    "desc": "Airy coastal cyan white, soothing for spa bathrooms.",
    "popularity": 88
  },
  {
    "code": "7280",
    "name": "Indigo Depths",
    "brand": "Asian Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#283B5E",
    "lrv": 14,
    "finish": "Royale Luxury Matte",
    "desc": "Traditional South Indian indigo dye tone, timeless and grounding.",
    "popularity": 90
  },
  {
    "code": "BG-B55",
    "name": "Blue Dome",
    "brand": "Berger Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1E4E79",
    "lrv": 18,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Stately blue inspired by palace domes and classical architecture.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "BG-B22",
    "name": "Lagoon Splash",
    "brand": "Berger Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#3FA7D6",
    "lrv": 38,
    "finish": "Easy Clean Emulsion",
    "desc": "Playful vibrant sky-cyan, energizing for kids bedrooms & study areas.",
    "popularity": 86
  },
  {
    "code": "NER-1210",
    "name": "Imperial Blue",
    "brand": "Kansai Nerolac",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1C3A5E",
    "lrv": 13,
    "finish": "Impressions Eco Clean",
    "desc": "Regal sapphire navy with high color retention under LED spotlights.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "NER-1244",
    "name": "Himalayan Breeze",
    "brand": "Kansai Nerolac",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#8EBCD4",
    "lrv": 49,
    "finish": "Beauty Gold Emulsion",
    "desc": "Gentle pastel mountain blue, visually cools hot south-facing rooms.",
    "popularity": 87
  },
  {
    "code": "DL-512",
    "name": "Sapphire Charm",
    "brand": "Dulux",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#235789",
    "lrv": 16,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Lustrous jewel sapphire accent tone, creates immediate drama in foyers.",
    "popularity": 90
  },
  {
    "code": "DL-530",
    "name": "Aegean Teal",
    "brand": "Dulux",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#2E6171",
    "lrv": 21,
    "finish": "Velvet Touch Platinum",
    "desc": "Deep marine teal, popular for modern modular kitchen backsplashes.",
    "popularity": 89
  },
  {
    "code": "BO-BL01",
    "name": "Majestic Ocean",
    "brand": "Birla Opus",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#16324F",
    "lrv": 11,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "Deep oceanic blue with ultra-smooth velvety finish.",
    "popularity": 88
  },
  {
    "code": "NP-BL302",
    "name": "Breeze Cobalt",
    "brand": "Nippon Paint",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#2A4D69",
    "lrv": 17,
    "finish": "Spotless Nxt Anti-Bacterial",
    "desc": "Stain-resistant cobalt blue, elegant behind living room entertainment units.",
    "popularity": 87
  },
  {
    "code": "IND-BL05",
    "name": "Indigo Velvet Blue",
    "brand": "Indigo Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1E3264",
    "lrv": 13,
    "finish": "Metallic Emulsion Tone",
    "desc": "Rich indigo with high sheen reflection, beloved for TV feature walls.",
    "popularity": 89
  },
  {
    "code": "SW-6244",
    "name": "Naval Blue",
    "brand": "Sherwin-Williams",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1B2E3D",
    "lrv": 10,
    "finish": "Emerald Luxury Interior",
    "desc": "Iconic global Color of the Year, transformative for focal walls & cabinetry.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "7612",
    "name": "Srirangam Temple Green",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "heritage_trichy",
    "hex": "#264E36",
    "lrv": 14,
    "finish": "Royale Luxury Matte",
    "desc": "Deep heritage bottle green, traditional companion for brass fittings and teak.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "7503",
    "name": "Pistachio Breeze",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#B8CDB5",
    "lrv": 58,
    "finish": "Royale Luxury Sheen",
    "desc": "Calm restorative pastel sage green, ideal for home offices and study areas.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "7699",
    "name": "Cardamom Pod",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#7A8B6B",
    "lrv": 32,
    "finish": "Royale Luxury Matte",
    "desc": "Muted botanical green reminiscent of spice plantations, soothing and warm.",
    "popularity": 88
  },
  {
    "code": "7645",
    "name": "Palm Frond",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#3D5A45",
    "lrv": 19,
    "finish": "Royale Luxury Sheen",
    "desc": "Lush tropical foliage hue for indoor atrium and balcony backdrop walls.",
    "popularity": 86
  },
  {
    "code": "7580",
    "name": "Forest Glade",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#1D3B2C",
    "lrv": 10,
    "finish": "Royale Aspira Ultra Sheen",
    "desc": "Velvety dark botanical green, creates luxurious boutique hotel aesthetic.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "BG-418",
    "name": "Olive Grove",
    "brand": "Berger Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#6B7A58",
    "lrv": 27,
    "finish": "Silk Glamor Emulsion",
    "desc": "Earthy organic green bringing nature and grounding calm indoors.",
    "popularity": 88
  },
  {
    "code": "BG-425",
    "name": "Morning Meadow",
    "brand": "Berger Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#A1B896",
    "lrv": 47,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Dew-fresh light botanical green for breakfast areas and kitchen corridors.",
    "popularity": 85
  },
  {
    "code": "NER-2431",
    "name": "Jade Whisper",
    "brand": "Kansai Nerolac",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#4A6B53",
    "lrv": 21,
    "finish": "Impressions Eco Clean",
    "desc": "Soothing gemstone jade with purifying low-odor formulation.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "NER-2415",
    "name": "Mint Frost",
    "brand": "Kansai Nerolac",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#C5D8C1",
    "lrv": 64,
    "finish": "Beauty Gold Emulsion",
    "desc": "Subtle cooling pastel green that opens up compact balconies and washrooms.",
    "popularity": 87
  },
  {
    "code": "DL-G09",
    "name": "Celadon Mist",
    "brand": "Dulux",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#D0DAC8",
    "lrv": 67,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Delicate porcelain pale green, adds an airy freshness to bedrooms.",
    "popularity": 88
  },
  {
    "code": "DL-G22",
    "name": "Emerald Luxe",
    "brand": "Dulux",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#1E4338",
    "lrv": 11,
    "finish": "Velvet Touch Platinum",
    "desc": "Deep regal jewel green, pairs gorgeously with brass lighting fixtures.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "BO-GR02",
    "name": "Eucalyptus Whisper",
    "brand": "Birla Opus",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#8A9A86",
    "lrv": 38,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "Airy silver-green eucalyptus leaf tone, highly restorative.",
    "popularity": 87
  },
  {
    "code": "NP-GR110",
    "name": "Botanical Palm",
    "brand": "Nippon Paint",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#2B533E",
    "lrv": 16,
    "finish": "Spotless Nxt Anti-Bacterial",
    "desc": "Rich rainforest green with easy-to-clean stain protection.",
    "popularity": 89
  },
  {
    "code": "SW-6204",
    "name": "Sea Salt",
    "brand": "Sherwin-Williams",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#CDD2C8",
    "lrv": 63,
    "finish": "Emerald Luxury Interior",
    "desc": "Bestselling subtle muted grey-green, shifts delightfully across morning & evening light.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "0533",
    "name": "Madurai Terracotta",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "heritage_trichy",
    "hex": "#B95D43",
    "lrv": 28,
    "finish": "Royale Luxury Matte",
    "desc": "Rich earthenware red-orange, iconic for courtyards, verandahs and porticos.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "8109",
    "name": "Imperial Crimson",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#982A35",
    "lrv": 15,
    "finish": "Royale Luxury Sheen",
    "desc": "Vibrant celebratory maroon, beloved for festive dining and living halls.",
    "popularity": 90
  },
  {
    "code": "0544",
    "name": "Chettinad Brick Red",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "heritage_trichy",
    "hex": "#A04533",
    "lrv": 21,
    "finish": "Royale Luxury Matte",
    "desc": "Traditional fired terracotta clay, pairs with Athangudi handmade floor tiles.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "8092",
    "name": "Deep Vermilion",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#B23A2B",
    "lrv": 22,
    "finish": "Royale Luxury Sheen",
    "desc": "Festive red-orange bringing energy and warmth to formal dining areas.",
    "popularity": 86
  },
  {
    "code": "0519",
    "name": "Coral Shell",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#E3927D",
    "lrv": 46,
    "finish": "Royale Luxury Matte",
    "desc": "Gentle blush coral, flatters ambient warm chandelier illumination.",
    "popularity": 88
  },
  {
    "code": "BG-R11",
    "name": "Spice Market",
    "brand": "Berger Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#9B443B",
    "lrv": 23,
    "finish": "Silk Glamor Emulsion",
    "desc": "Cinnamon clove spice hue, comforting and welcoming.",
    "popularity": 87
  },
  {
    "code": "BG-R28",
    "name": "Ruby Velvet",
    "brand": "Berger Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#8C2731",
    "lrv": 13,
    "finish": "Silk Glamor High Sheen",
    "desc": "Opulent jewel ruby with shimmering evening light pickup.",
    "popularity": 89,
    "isPopular": true
  },
  {
    "code": "NER-3105",
    "name": "Rustic Copper",
    "brand": "Kansai Nerolac",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#A85338",
    "lrv": 24,
    "finish": "Impressions Eco Clean",
    "desc": "Earthy burnished copper tone, warm accent for archways & foyers.",
    "popularity": 88
  },
  {
    "code": "NER-3140",
    "name": "Royal Maroon",
    "brand": "Kansai Nerolac",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#6E1D24",
    "lrv": 10,
    "finish": "Beauty Gold Emulsion",
    "desc": "Rich temple maroon with high durability and deep pigmentation.",
    "popularity": 86
  },
  {
    "code": "DL-R18",
    "name": "Tuscan Red",
    "brand": "Dulux",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#8F343A",
    "lrv": 14,
    "finish": "Velvet Touch Platinum",
    "desc": "Sophisticated wine red providing intimate atmosphere in private dining rooms.",
    "popularity": 89
  },
  {
    "code": "BO-RD01",
    "name": "Crimson Glow",
    "brand": "Birla Opus",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#A32835",
    "lrv": 15,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "High-chroma luxury red with velvety depth.",
    "popularity": 86
  },
  {
    "code": "SW-6320",
    "name": "Bravado Red",
    "brand": "Sherwin-Williams",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#963836",
    "lrv": 14,
    "finish": "Emerald Luxury Interior",
    "desc": "Bold designer statement red for dramatic entryways & accents.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "0372",
    "name": "Marigold Festive Yellow",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "heritage_trichy",
    "hex": "#E5A823",
    "lrv": 52,
    "finish": "Royale Luxury Sheen",
    "desc": "Celebratory temple garland marigold yellow, infuses joyous light into living halls.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "0388",
    "name": "Lemon Soufflé",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F9E69F",
    "lrv": 78,
    "finish": "Royale Luxury Matte",
    "desc": "Soft pastel butter yellow, enhances energy in children study rooms.",
    "popularity": 89
  },
  {
    "code": "0395",
    "name": "Mustard Gold",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#C8932C",
    "lrv": 41,
    "finish": "Royale Luxury Sheen",
    "desc": "Regal South Indian turmeric gold, magnificent behind brass idols.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "BG-Y09",
    "name": "Radiant Amber",
    "brand": "Berger Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#DCA038",
    "lrv": 48,
    "finish": "Silk Glamor Emulsion",
    "desc": "Warm luminous honey gold that radiates positivity.",
    "popularity": 86
  },
  {
    "code": "BG-Y14",
    "name": "Buttercup Breeze",
    "brand": "Berger Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F5DC8C",
    "lrv": 72,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Sunny cheerful pastel for breakfast verandas and corridors.",
    "popularity": 84
  },
  {
    "code": "NER-1802",
    "name": "Golden Ray",
    "brand": "Kansai Nerolac",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F2C14E",
    "lrv": 61,
    "finish": "Impressions Eco Clean",
    "desc": "Bright sunbeam yellow that lifts mood in creative studios.",
    "popularity": 88
  },
  {
    "code": "DL-Y05",
    "name": "Corn Harvest",
    "brand": "Dulux",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#E8B94A",
    "lrv": 54,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Golden cornfield glow, traditional pairing with teak doors.",
    "popularity": 85
  },
  {
    "code": "SW-6674",
    "name": "Crisp Gold",
    "brand": "Sherwin-Williams",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#E8C76D",
    "lrv": 62,
    "finish": "Emerald Luxury Interior",
    "desc": "Warm luminous amber-gold, architectural favorite for warm palettes.",
    "popularity": 90
  },
  {
    "code": "8281",
    "name": "Platinum Mist",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#E4E7EB",
    "lrv": 79,
    "finish": "Royale Luxury Matte",
    "desc": "Clean architectural light grey, ideal companion for modern Scandinavian designs.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "8294",
    "name": "Charcoal Luxe",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#2C3038",
    "lrv": 11,
    "finish": "Royale Luxury Matte",
    "desc": "Deep dramatic matte charcoal, stunning contrast behind TV consoles & brass sconces.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "8290",
    "name": "Industrial Smoke",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#585F6B",
    "lrv": 24,
    "finish": "Royale Luxury Sheen",
    "desc": "Medium cool concrete grey for modern tech offices and contemporary lofts.",
    "popularity": 90
  },
  {
    "code": "8275",
    "name": "Urban Slate",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#4A505A",
    "lrv": 18,
    "finish": "Royale Aspira Ultra Sheen",
    "desc": "Rich charcoal slate tone that commands attention on accent partitions.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "BG-G12",
    "name": "Silver Feather",
    "brand": "Berger Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#D6DADE",
    "lrv": 72,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Airy silver grey that expands narrow corridors and apartment hallways.",
    "popularity": 89
  },
  {
    "code": "BG-G25",
    "name": "Castle Rock",
    "brand": "Berger Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#525964",
    "lrv": 21,
    "finish": "Silk Glamor Emulsion",
    "desc": "Fortress stone grey providing solid grounding to high-ceiling rooms.",
    "popularity": 87
  },
  {
    "code": "NER-4211",
    "name": "Titanium Grey",
    "brand": "Kansai Nerolac",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#6A7079",
    "lrv": 29,
    "finish": "Impressions Eco Clean",
    "desc": "Sleek metallic-inspired grey, perfect for minimalist apartments.",
    "popularity": 90
  },
  {
    "code": "NER-4240",
    "name": "Obsidian Velvet",
    "brand": "Kansai Nerolac",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#212529",
    "lrv": 8,
    "finish": "Impressions Ultra Sheen",
    "desc": "Deep velvety black-grey for ultra-luxury theater lounges.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "DL-742",
    "name": "Velvet Midnight",
    "brand": "Dulux",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#222B38",
    "lrv": 9,
    "finish": "Velvet Touch Platinum",
    "desc": "Dramatic slate charcoal with smooth non-reflective matte touch.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "DL-019",
    "name": "Pearl Mist",
    "brand": "Dulux",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#E6E9ED",
    "lrv": 79,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Shimmering silver-white mist, enhances natural room brightness.",
    "popularity": 88
  },
  {
    "code": "BO-G05",
    "name": "Graphite Elegance",
    "brand": "Birla Opus",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#373B41",
    "lrv": 13,
    "finish": "Opus Calista Luxury Sheen",
    "desc": "Sleek dark graphite with velvety light absorption.",
    "popularity": 89,
    "isPopular": true
  },
  {
    "code": "NP-G401",
    "name": "Nordic Shadow",
    "brand": "Nippon Paint",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#8C929D",
    "lrv": 41,
    "finish": "Spotless Nxt Anti-Bacterial",
    "desc": "Cool Scandinavian grey with high washability.",
    "popularity": 86
  },
  {
    "code": "SW-7015",
    "name": "Repose Gray",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#CCC5BA",
    "lrv": 58,
    "finish": "Emerald Luxury Interior",
    "desc": "Globally celebrated greige, warms up north light and balances south light.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "SW-7069",
    "name": "Iron Ore",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#303030",
    "lrv": 9,
    "finish": "Duration Home Matte",
    "desc": "Softer than pure black, adds immense architectural presence to focal walls.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "7142",
    "name": "Royal Velvet Plum",
    "brand": "Asian Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#4A2A4B",
    "lrv": 11,
    "finish": "Royale Luxury Sheen",
    "desc": "Opulent regal purple, creates an intimate royal aura in master bedrooms.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "7125",
    "name": "Orchid Dream",
    "brand": "Asian Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#D7BED8",
    "lrv": 62,
    "finish": "Royale Luxury Matte",
    "desc": "Delicate pastel lilac lavender, beloved for powder rooms and vanity spaces.",
    "popularity": 89
  },
  {
    "code": "BG-P12",
    "name": "Amethyst Mist",
    "brand": "Berger Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#B89ABF",
    "lrv": 44,
    "finish": "Silk Glamor Soft Sheen",
    "desc": "Soothing crystal amethyst for calm meditative bedrooms.",
    "popularity": 85
  },
  {
    "code": "DL-P04",
    "name": "Persian Violet",
    "brand": "Dulux",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#5E3A6E",
    "lrv": 16,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Rich mystical violet with luxurious luster.",
    "popularity": 87
  },
  {
    "code": "SW-6548",
    "name": "Grape Harvest",
    "brand": "Sherwin-Williams",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#64475E",
    "lrv": 18,
    "finish": "Emerald Luxury Interior",
    "desc": "Sophisticated smoky plum, exceptional pairing with brass accents.",
    "popularity": 90,
    "isPopular": true
  },
  {
    "code": "X101",
    "name": "Trichy Rockfort Granite",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#636872",
    "lrv": 26,
    "finish": "Apex Ultima Protek Matte",
    "desc": "Weather-defending medium granite grey, high resistance to UV and rain staining.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "X124",
    "name": "Cantonment Sandstone",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#D1BA9C",
    "lrv": 55,
    "finish": "Apex Ultima Exterior",
    "desc": "Sunlight-reflective beige, keeps Trichy bungalows cooler during peak summers.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "X208",
    "name": "Monsoon Cloud Ash",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#A4ADB6",
    "lrv": 51,
    "finish": "Apex Ultima Exterior",
    "desc": "Clean modern slate exterior finish for contemporary elevations.",
    "popularity": 92
  },
  {
    "code": "X310",
    "name": "Basalt Charcoal Protek",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#36393E",
    "lrv": 12,
    "finish": "Apex Ultima Protek Duralife",
    "desc": "15-Year warranty dark boundary wall and highlight pillar exterior color.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "X145",
    "name": "Coastal Almond Exterior",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#E3D2BC",
    "lrv": 64,
    "finish": "Apex Weatherproof Emulsion",
    "desc": "High-reflectance villa facade tone, repels dirt and algae accumulation.",
    "popularity": 91
  },
  {
    "code": "BG-EX7",
    "name": "WeatherCoat Terracotta Shield",
    "brand": "Berger Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#A75D48",
    "lrv": 26,
    "finish": "WeatherCoat Long Life",
    "desc": "10-Year warranty exterior protection for coastal & central Tamil Nadu humidity.",
    "popularity": 92,
    "isPopular": true
  },
  {
    "code": "BG-EX12",
    "name": "WeatherCoat Sand Drift",
    "brand": "Berger Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#D8C6A5",
    "lrv": 57,
    "finish": "WeatherCoat All Guard",
    "desc": "Dirt-pickup resistant beige with silicon additives.",
    "popularity": 88
  },
  {
    "code": "NER-EX01",
    "name": "Excel Mica Marble White",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F2F2EC",
    "lrv": 83,
    "finish": "Excel Mica Marble",
    "desc": "Reinforced with mica and marble particles for crack-bridging exterior protection.",
    "popularity": 91,
    "isPopular": true
  },
  {
    "code": "NER-EX18",
    "name": "Excel Desert Stone",
    "brand": "Kansai Nerolac",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#C5B18D",
    "lrv": 48,
    "finish": "Excel Total Protek",
    "desc": "Robust exterior stone tone resisting thermal expansion cracks.",
    "popularity": 87
  },
  {
    "code": "DL-WS01",
    "name": "Weathershield Max White",
    "brand": "Dulux",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F7F7F7",
    "lrv": 90,
    "finish": "Weathershield Max",
    "desc": "SunReflect technology lowers external wall surface temperature by up to 5°C.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "DL-WS15",
    "name": "Weathershield Terracotta",
    "brand": "Dulux",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#9F5542",
    "lrv": 24,
    "finish": "Weathershield Powerflexx",
    "desc": "Flexible elastomeric exterior formula that stretches over hairline cracks.",
    "popularity": 89
  },
  {
    "code": "NP-WB01",
    "name": "Weatherbond Pro Stone",
    "brand": "Nippon Paint",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#8D929A",
    "lrv": 41,
    "finish": "Weatherbond Pro Anti-Algae",
    "desc": "Quartz-hard exterior formula resisting heavy tropical monsoon rains.",
    "popularity": 89
  },
  {
    "code": "IND-EXT09",
    "name": "Dirtproof & Waterproof Exterior",
    "brand": "Indigo Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#DBC5A0",
    "lrv": 58,
    "finish": "Dirtproof & Waterproof",
    "desc": "Nanotechnology exterior barrier that washes clean with rainfall.",
    "popularity": 88
  },
  {
    "code": "RP-SAF1",
    "name": "Safari Sandstorm (Gold Wash)",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#C5A059",
    "lrv": 44,
    "finish": "Royale Play Safari Texture",
    "desc": "Metallic textured dunes catching halogen ceiling spotlights.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "RP-STC2",
    "name": "Stucco Venetian Marble",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#E5E1D8",
    "lrv": 76,
    "finish": "Royale Play Stucco Italian Plaster",
    "desc": "Ultra-smooth reflective faux-marble finish troweled by master artisans.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "RP-MET3",
    "name": "Brushed Copper Glow",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#B87333",
    "lrv": 31,
    "finish": "Royale Play Metallic Finish",
    "desc": "Gleaming metallic copper spatula texture for focal foyer walls.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "RP-SIL4",
    "name": "Dune Silver Sheen",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#BFC5CB",
    "lrv": 58,
    "finish": "Royale Play Dune Texture",
    "desc": "Cool swirling metallic silver grain catching ambient morning rays.",
    "popularity": 92
  },
  {
    "code": "RP-BRZ5",
    "name": "Antique Bronze Shimmer",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#8E6738",
    "lrv": 25,
    "finish": "Royale Play Metallic Topcoat",
    "desc": "Rich burnished bronze luxury finish for dining feature backdrops.",
    "popularity": 91
  },
  {
    "code": "BG-TEX01",
    "name": "Expressions Gold Leaf",
    "brand": "Berger Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#D4AF37",
    "lrv": 51,
    "finish": "Berger Expressions Metallic",
    "desc": "24K gold metallic shimmer for mandir arches and banquet spaces.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "IND-MET01",
    "name": "Indigo Sparkling Silver",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#C0C0C0",
    "lrv": 62,
    "finish": "Metallic Emulsion High Sparkle",
    "desc": "Micro-mica glitter technology for high-energy accent walls.",
    "popularity": 90
  },
  {
    "code": "WD-01",
    "name": "Teak Gold Varnish",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#8C5A2B",
    "lrv": 19,
    "finish": "PU Palette Clear Gloss",
    "desc": "Restores natural golden grain on Chettinad and Burma teak entry doors.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "WD-02",
    "name": "Deep Walnut Satin",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#4A2E18",
    "lrv": 10,
    "finish": "PU Palette Matte Sealer",
    "desc": "Dark luxurious European walnut tone for wooden staircases and handrails.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "WD-03",
    "name": "Rosewood Heritage",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#3B1E12",
    "lrv": 7,
    "finish": "PU Palette Gloss Polish",
    "desc": "Deep reddish-black classic Chettinad rosewood finish for solid wood frames.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "WD-04",
    "name": "Honey Oak Gloss",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#B87832",
    "lrv": 27,
    "finish": "WoodTech PU Exterior Gloss",
    "desc": "UV-shielded exterior wood finish for balcony rafters and pergolas.",
    "popularity": 90
  },
  {
    "code": "EN-09",
    "name": "Apcolite Gloss Black Enamel",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#111215",
    "lrv": 4,
    "finish": "Apcolite Premium High Gloss",
    "desc": "High-durability anti-rust enamel for wrought iron compound gates and grilles.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "EN-22",
    "name": "Apcolite Pure White Enamel",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#F9FBFD",
    "lrv": 93,
    "finish": "Apcolite Satin Enamel",
    "desc": "Washable, chip-resistant enamel for window panes and bathroom door panels.",
    "popularity": 92
  },
  {
    "code": "BG-LX01",
    "name": "Luxol High Gloss Signal Red",
    "brand": "Berger Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#961B20",
    "lrv": 13,
    "finish": "Luxol High Gloss Enamel",
    "desc": "Mirror-gloss rust preventive enamel for factory machinery and gate highlights.",
    "popularity": 88
  },
  {
    "code": "NER-EN05",
    "name": "Nerolac Gloss Machine Green",
    "brand": "Kansai Nerolac",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#1D5A38",
    "lrv": 15,
    "finish": "Synthetic Enamel Super Gloss",
    "desc": "Anti-corrosive synthetic enamel for structural steel pillars and water tanks.",
    "popularity": 87
  },
  {
    "code": "JSW-H01",
    "name": "Halo Saffron Radiance",
    "brand": "JSW Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#D75B32",
    "lrv": 28,
    "finish": "Halo Luxury Matte Silk",
    "desc": "Vibrant festive saffron for pooja corners, temple rooms, and South Indian entryway accents.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "JSW-H02",
    "name": "Halo Mystic Ocean",
    "brand": "JSW Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#18476B",
    "lrv": 14,
    "finish": "Halo Silk Sheen",
    "desc": "Deep marine navy, creating majestic formal dining walls and executive studies.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "JSW-H03",
    "name": "Halo White Lily",
    "brand": "JSW Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FAF9F4",
    "lrv": 91,
    "finish": "Halo Luxury Matte",
    "desc": "Pure pristine white with ultra-low odor formulation, ideal for nurseries and master suites.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "JSW-H04",
    "name": "Halo Cashmere Silk",
    "brand": "JSW Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E4D8C7",
    "lrv": 69,
    "finish": "Halo Silk Velvet",
    "desc": "Luxurious muted beige with undertones of toasted oats for serene open-concept living halls.",
    "popularity": 93
  },
  {
    "code": "JSW-H05",
    "name": "Halo Emerald Glade",
    "brand": "JSW Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#2B5842",
    "lrv": 16,
    "finish": "Halo Silk Sheen",
    "desc": "Rich jewel green with botanical depth, perfect for statement accent walls behind headboards.",
    "popularity": 92
  },
  {
    "code": "JSW-H06",
    "name": "Halo Royal Orchid",
    "brand": "JSW Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#5E3861",
    "lrv": 15,
    "finish": "Halo Luxury Matte",
    "desc": "Majestic purple tone evoking royal silk sarees, ideal for boutique dressing areas.",
    "popularity": 90
  },
  {
    "code": "JSW-H07",
    "name": "Halo Golden Sunbeam",
    "brand": "JSW Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F0BA51",
    "lrv": 62,
    "finish": "Halo Satin Sheen",
    "desc": "Luminous warm amber bringing solar cheer to breakfast tables and North-facing corridors.",
    "popularity": 89
  },
  {
    "code": "JSW-A01",
    "name": "Aurus Heritage Red Clay",
    "brand": "JSW Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#A04533",
    "lrv": 20,
    "finish": "Aurus Luxury Exterior Shield",
    "desc": "Chettinad brick exterior tone offering 10-year anti-fungal protection against tropical heat.",
    "popularity": 95
  },
  {
    "code": "JSW-A02",
    "name": "Aurus Coastal Dune",
    "brand": "JSW Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#DCCDB8",
    "lrv": 63,
    "finish": "Aurus Weather Shield",
    "desc": "High-durability sand shade reflecting harsh South Indian UV rays on exterior villas.",
    "popularity": 91
  },
  {
    "code": "JSW-A03",
    "name": "Aurus Granite Cliff",
    "brand": "JSW Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#4A5057",
    "lrv": 18,
    "finish": "Aurus Exterior Elastomeric",
    "desc": "Modern charcoal finish for exterior porch pillars, parapets, and boundary walls.",
    "popularity": 93
  },
  {
    "code": "JSW-P01",
    "name": "Pixa Frosty Mint",
    "brand": "JSW Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#D1E6DA",
    "lrv": 75,
    "finish": "Pixa Silk Emulsion",
    "desc": "Refreshing pastel mint with cooling aura, popular in kid bedrooms and study desks.",
    "popularity": 88
  },
  {
    "code": "JSW-IW01",
    "name": "I-Wash Stain Pearl",
    "brand": "JSW Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F3EFE7",
    "lrv": 85,
    "finish": "I-Wash 100% Scrubbable",
    "desc": "Ultra-washable anti-stain interior coating built for high-traffic corridors and dining halls.",
    "popularity": 95
  },
  {
    "code": "BP-S01",
    "name": "Shinghar Ivory Grace",
    "brand": "British Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F6F3E7",
    "lrv": 87,
    "finish": "Shinghar Luxury Emulsion Matte",
    "desc": "Timeless colonial ivory with warm undertones, favoured for grand ancestral bungalows.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "BP-S02",
    "name": "Shinghar Royal Burgundy",
    "brand": "British Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#7A2234",
    "lrv": 12,
    "finish": "Shinghar Silk Sheen",
    "desc": "Opulent vintage wine red, creating cozy drama on dining accent walls and home theaters.",
    "popularity": 91
  },
  {
    "code": "BP-S03",
    "name": "Shinghar Meadow Green",
    "brand": "British Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#4B7756",
    "lrv": 27,
    "finish": "Shinghar Luxury Smooth",
    "desc": "Earthy lush garden green bringing the outdoors inside living and patio seating areas.",
    "popularity": 89
  },
  {
    "code": "BP-S04",
    "name": "Shinghar Deep Marine",
    "brand": "British Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1F3C59",
    "lrv": 13,
    "finish": "Shinghar Silk Sheen",
    "desc": "Classic British navy hue offering crisp contrast against white window trims and ceilings.",
    "popularity": 93
  },
  {
    "code": "BP-S05",
    "name": "Shinghar Golden Butter",
    "brand": "British Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F4D47C",
    "lrv": 68,
    "finish": "Shinghar Luxury Emulsion",
    "desc": "Warm comforting buttercup tone ideal for traditional pooja and kitchen areas.",
    "popularity": 88
  },
  {
    "code": "BP-EC01",
    "name": "Expa Cool Arctic White",
    "brand": "British Paints",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F8F9FA",
    "lrv": 92,
    "finish": "Expa Cool Heat Reflective",
    "desc": "Heat-reflective exterior elastomeric paint lowering indoor roof temperatures by up to 5°C.",
    "popularity": 96
  },
  {
    "code": "BP-EC02",
    "name": "Expa Cool Terracotta Shield",
    "brand": "British Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#B2533E",
    "lrv": 23,
    "finish": "Expa Cool Weatherproof",
    "desc": "Sturdy terracotta shade crafted for South Indian temple gopurams and villa porticos.",
    "popularity": 92
  },
  {
    "code": "BP-EC03",
    "name": "Expa Cool Sand Drift",
    "brand": "British Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#D8C5A8",
    "lrv": 58,
    "finish": "Expa Cool Exterior Coat",
    "desc": "Weather-beaten desert beige protecting coastal and highway villas from monsoon grime.",
    "popularity": 90
  },
  {
    "code": "BP-24C01",
    "name": "24 Carat Teak Brown",
    "brand": "British Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#5E381E",
    "lrv": 12,
    "finish": "24 Carat Super Gloss Enamel",
    "desc": "Tough mirror-like enamel for main wooden doors, window frames, and exterior railings.",
    "popularity": 92
  },
  {
    "code": "BP-24C02",
    "name": "24 Carat Jet Black",
    "brand": "British Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#0D0E10",
    "lrv": 3,
    "finish": "24 Carat Anti-Corrosive Gloss",
    "desc": "Industrial-grade anti-rust gloss enamel for wrought iron boundary gates and staircase railings.",
    "popularity": 95
  },
  {
    "code": "SH-01",
    "name": "Signature Velvet White",
    "brand": "Shalimar Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F7F6F1",
    "lrv": 89,
    "finish": "Signature Luxury Emulsion",
    "desc": "Rich velvety off-white manufactured by India’s oldest paint house since 1902.",
    "popularity": 93,
    "isPopular": true
  },
  {
    "code": "SH-02",
    "name": "Signature Royal Indigo",
    "brand": "Shalimar Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1D3557",
    "lrv": 12,
    "finish": "Signature Sheen Luxe",
    "desc": "Historic deep royal blue, providing commanding presence on luxury living room feature walls.",
    "popularity": 92
  },
  {
    "code": "SH-03",
    "name": "Signature Saffron Heritage",
    "brand": "Shalimar Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#D06037",
    "lrv": 27,
    "finish": "Signature Matte",
    "desc": "Traditional saffron red with earth mineral pigments for courtyard corridors and pooja niches.",
    "popularity": 91
  },
  {
    "code": "SH-04",
    "name": "Signature Emerald Palace",
    "brand": "Shalimar Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#23533E",
    "lrv": 15,
    "finish": "Signature Velvet Sheen",
    "desc": "Palace emerald green inspired by colonial architecture, best paired with brass hardware.",
    "popularity": 90
  },
  {
    "code": "SH-05",
    "name": "Signature Warm Biscuit",
    "brand": "Shalimar Paints",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#DECBB3",
    "lrv": 62,
    "finish": "Signature Smooth Matte",
    "desc": "Gentle warm neutral bringing cozy understated luxury to bedrooms and guest suites.",
    "popularity": 89
  },
  {
    "code": "SH-07",
    "name": "Superlac Pearl Grey",
    "brand": "Shalimar Paints",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#B8BFC6",
    "lrv": 52,
    "finish": "Superlac Acrylic Emulsion",
    "desc": "Neutral cool grey with silvery undertones, popular in contemporary IT offices and flats.",
    "popularity": 88
  },
  {
    "code": "SH-09",
    "name": "Weather Pro Fortress Grey",
    "brand": "Shalimar Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#5A626A",
    "lrv": 23,
    "finish": "Weather Pro Anti-Dirt Exterior",
    "desc": "Heavy-duty weather barrier shielding commercial facades from road dust and monsoon algae.",
    "popularity": 91
  },
  {
    "code": "SH-10",
    "name": "Weather Pro Terracotta Red",
    "brand": "Shalimar Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#9A4130",
    "lrv": 19,
    "finish": "Weather Pro Exterior Guard",
    "desc": "Earthy brick exterior shade retaining vibrant color without fading under tropical sun.",
    "popularity": 90
  },
  {
    "code": "SH-12",
    "name": "Superlac Gloss Enamel Black",
    "brand": "Shalimar Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#141518",
    "lrv": 4,
    "finish": "Superlac Synthetic High Gloss",
    "desc": "Tough mirror enamel for industrial ironwork, compound gates, and window safety grilles.",
    "popularity": 93
  },
  {
    "code": "BM-OC17",
    "name": "White Dove",
    "brand": "Benjamin Moore",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#EFEFEA",
    "lrv": 85,
    "finish": "Aura Matte / Eggshell",
    "desc": "World’s #1 designer off-white with delicate creamy warmth; perfect for open living spaces and trims.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "BM-HC154",
    "name": "Hale Navy",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#232D37",
    "lrv": 9,
    "finish": "Regal Select Matte",
    "desc": "The definitive architectural deep navy; anchors focal accent walls and luxury cabinetry.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "BM-OC65",
    "name": "Chantilly Lace",
    "brand": "Benjamin Moore",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F7F8F5",
    "lrv": 90,
    "finish": "Aura Luxury Sheen",
    "desc": "The purest, cleanest white with virtually no yellow or grey undertones; favored for ceilings and trims.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "BM-HC172",
    "name": "Revere Pewter",
    "brand": "Benjamin Moore",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#CCC7B9",
    "lrv": 55,
    "finish": "Regal Select Eggshell",
    "desc": "Iconic warm greige bridging warm wood tones with modern grey elements seamlessly.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "BM-HC168",
    "name": "Chelsea Gray",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#7C7974",
    "lrv": 22,
    "finish": "Aura Matte",
    "desc": "Sophisticated medium charcoal with subtle warm undertones for modern feature walls and fireplaces.",
    "popularity": 95
  },
  {
    "code": "BM-HC173",
    "name": "Edgecomb Gray",
    "brand": "Benjamin Moore",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#DDD8CA",
    "lrv": 63,
    "finish": "Regal Select Eggshell",
    "desc": "Airy, organic greige functioning as the perfect soft whole-house neutral backdrop.",
    "popularity": 96
  },
  {
    "code": "BM-OC45",
    "name": "Swiss Coffee",
    "brand": "Benjamin Moore",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F1EDE2",
    "lrv": 83,
    "finish": "Aura Satin",
    "desc": "Creamy warm white with subtle yellow-golden undertones; creates an inviting, cozy atmosphere.",
    "popularity": 96
  },
  {
    "code": "BM-HC166",
    "name": "Kendall Charcoal",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#4A4A49",
    "lrv": 13,
    "finish": "Regal Select Flat",
    "desc": "Deep luxurious slate charcoal; dramatic and moody on dining room accent walls and doors.",
    "popularity": 94
  },
  {
    "code": "BM-AF290",
    "name": "Caliente Red",
    "brand": "Benjamin Moore",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#8C2B2D",
    "lrv": 12,
    "finish": "Aura Luxury Sheen",
    "desc": "Charismatic, spicy red statement tone chosen by global designers for dramatic dining entrances.",
    "popularity": 93
  },
  {
    "code": "BM-1495",
    "name": "October Mist",
    "brand": "Benjamin Moore",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#B2B9A8",
    "lrv": 46,
    "finish": "Regal Select Matte",
    "desc": "Serene silvery sage green connecting interiors with nature; perfect for calm bedroom sanctuaries.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "BM-OC20",
    "name": "Pale Oak",
    "brand": "Benjamin Moore",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#E3DFD5",
    "lrv": 70,
    "finish": "Aura Eggshell",
    "desc": "Graceful light taupe with a hint of warm pearl; brightens dimly lit corridors effortlessly.",
    "popularity": 94
  },
  {
    "code": "BM-2136-40",
    "name": "Aegean Teal",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#5E797E",
    "lrv": 25,
    "finish": "Regal Select Satin",
    "desc": "Balanced blend of blue-green with grey patina; deeply soothing in master bathrooms and studies.",
    "popularity": 94
  },
  {
    "code": "BM-HC143",
    "name": "Wythe Blue",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#8DA4A1",
    "lrv": 44,
    "finish": "Aura Satin",
    "desc": "Historic coastal blue-green with vintage charm, ideal for verandas and colonial window shutters.",
    "popularity": 91
  },
  {
    "code": "BM-2124-10",
    "name": "Wrought Iron",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "wood_metal",
    "hex": "#2F3235",
    "lrv": 8,
    "finish": "Advance Satin Enamel",
    "desc": "Soft architectural black with navy-charcoal depths; world-famous for exterior entry doors and shutters.",
    "popularity": 96
  },
  {
    "code": "SW-7029",
    "name": "Agreeable Gray",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D1CBC1",
    "lrv": 60,
    "finish": "Emerald Matte / Cashmere",
    "desc": "Sherwin-Williams’ #1 best-selling neutral worldwide; flawless balance of warm beige and modern grey.",
    "popularity": 99,
    "isPopular": true
  },
  {
    "code": "SW-9130",
    "name": "Evergreen Fog",
    "brand": "Sherwin-Williams",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#969A8F",
    "lrv": 34,
    "finish": "Emerald Interior Matte",
    "desc": "Versatile organic green-grey that symbolizes renewal; iconic for living rooms and headboard walls.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "SW-7048",
    "name": "Urbane Bronze",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#4A4640",
    "lrv": 11,
    "finish": "Duration Home Matte",
    "desc": "Warm grounded dark neutral with deep bronze stone warmth; elevates modern luxury interiors.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "SW-6258",
    "name": "Tricorn Black",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "wood_metal",
    "hex": "#1B1B1B",
    "lrv": 3,
    "finish": "Emerald Urethane Trim Enamel",
    "desc": "True neutral deep black with zero undertones; chosen by luxury architects for window sashes and trims.",
    "popularity": 98
  },
  {
    "code": "SW-7551",
    "name": "Greek Villa",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F0ECE2",
    "lrv": 84,
    "finish": "Emerald Interior Satin",
    "desc": "Sun-drenched Mediterranean off-white with delicate yellow-cream undertone for spacious halls.",
    "popularity": 95
  },
  {
    "code": "SW-7674",
    "name": "Peppercorn",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#4A4A4B",
    "lrv": 10,
    "finish": "SuperPaint Velvet",
    "desc": "Deep slate grey adding bold architectural punctuation to kitchen islands and accent walls.",
    "popularity": 94
  },
  {
    "code": "SW-6212",
    "name": "Quietude",
    "brand": "Sherwin-Williams",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#A0B2AB",
    "lrv": 48,
    "finish": "Cashmere Flat Enamel",
    "desc": "Tranquil seafoam sage offering a spa-like retreat for master baths and guest bedrooms.",
    "popularity": 92
  },
  {
    "code": "SW-9081",
    "name": "Redend Point",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#AE8B7B",
    "lrv": 30,
    "finish": "Emerald Matte",
    "desc": "Warm desert rose-beige embodying earthy warmth, perfect for welcoming foyers and reading nooks.",
    "popularity": 93
  },
  {
    "code": "7842",
    "name": "Royale Imperial Jade",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#1C4A3A",
    "lrv": 13,
    "finish": "Royale Luxury Teflon Matte",
    "desc": "Regal jewel-tone jade, favoured in luxury Tamil Nadu chettinad villas with polished brass lamps.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "0525",
    "name": "Royale Marigold Sunshine",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F6A828",
    "lrv": 54,
    "finish": "Royale Shyne Luster",
    "desc": "Radiant marigold yellow capturing festive auspicious light in pooja rooms and dining pavilions.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "X108",
    "name": "Apex Ultima Sandy Ochre",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "apex_exterior",
    "hex": "#CF9D52",
    "lrv": 44,
    "finish": "Apex Ultima Protek Duralife",
    "desc": "15-year warranty weatherproof exterior ochre protecting elevations from extreme tropical sun.",
    "popularity": 94
  },
  {
    "code": "X312",
    "name": "Apex Ultima Crimson Fort",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#8C3228",
    "lrv": 16,
    "finish": "Apex Ultima Nano Protek",
    "desc": "Rich heritage brick red formulated with color-stay technology against rain washing and UV.",
    "popularity": 92
  },
  {
    "code": "M005",
    "name": "Royale Play Safari Dune",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#C8A87D",
    "lrv": 46,
    "finish": "Royale Play Safari Textured Emulsion",
    "desc": "Fine metallic sand grain texture creating shimmering desert wind effects on TV unit backdrops.",
    "popularity": 96
  },
  {
    "code": "WD-05",
    "name": "WoodTech Rosewood PU Gloss",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#3D1C16",
    "lrv": 8,
    "finish": "WoodTech Aquadur PU Gloss",
    "desc": "Water-based high clarity PU wood finish accentuating natural grain on Burma teak and rosewood doors.",
    "popularity": 94
  },
  {
    "code": "BG-06",
    "name": "Silk Glamor Champagne Fizz",
    "brand": "Berger Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F5EFE0",
    "lrv": 84,
    "finish": "Silk Glamor High Emulsion",
    "desc": "Delicate champagne shimmer reflecting ambient chandelier light across high-ceiling living halls.",
    "popularity": 95
  },
  {
    "code": "BG-EXT06",
    "name": "WeatherCoat Champ Arctic Silver",
    "brand": "Berger Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#9CA3AF",
    "lrv": 42,
    "finish": "WeatherCoat Champ Elastomeric",
    "desc": "Silver exterior coating resisting dust pickup and fungal patches in humid riverbank zones.",
    "popularity": 91
  },
  {
    "code": "NER-0202",
    "name": "Impressions Warm Cashmere",
    "brand": "Kansai Nerolac",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#DDD2C1",
    "lrv": 64,
    "finish": "Impressions Eco Clean Ultra Matte",
    "desc": "Ultra-low VOC certified healthy home paint with high scrub resistance for family bedrooms.",
    "popularity": 93
  },
  {
    "code": "NER-EXT06",
    "name": "Excel Mica Marble Desert Sand",
    "brand": "Kansai Nerolac",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#C5B59D",
    "lrv": 51,
    "finish": "Excel Mica Marble Weatherproof",
    "desc": "Mica-reinforced exterior paint shielding architectural walls against hairline thermal cracks.",
    "popularity": 92
  },
  {
    "code": "DX-5025",
    "name": "Velvet Touch Tranquil Green",
    "brand": "Dulux",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#A2BCAC",
    "lrv": 50,
    "finish": "Velvet Touch Diamond Glo",
    "desc": "Dulux Global Colour of the Year nominee, blending serene pale eucalyptus with luxury sheen.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "DX-7008",
    "name": "Weathershield Deep Charcoal",
    "brand": "Dulux",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#3B3E43",
    "lrv": 14,
    "finish": "Weathershield Powerflexx",
    "desc": "Crack-bridging elastomeric exterior coat for architectural villa boundary bands and trims.",
    "popularity": 93
  },
  {
    "code": "BO-R03",
    "name": "Calista Royal Crimson",
    "brand": "Birla Opus",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#87232B",
    "lrv": 13,
    "finish": "Calista Luxury High Sheen",
    "desc": "Aditya Birla Group’s premier crimson luxury formulation for focal entryway statement walls.",
    "popularity": 94
  },
  {
    "code": "BO-G03",
    "name": "Calista Emerald Canopy",
    "brand": "Birla Opus",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#1D4536",
    "lrv": 14,
    "finish": "Calista Luxury Matte",
    "desc": "Deep forest green delivering dramatic backdrop behind teak credenzas and golden accents.",
    "popularity": 92
  },
  {
    "code": "NP-010",
    "name": "Spotless Nxt Anti-Bacterial Teal",
    "brand": "Nippon Paint",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#2B6A75",
    "lrv": 21,
    "finish": "Spotless Nxt Ultra Washable",
    "desc": "Anti-viral, anti-bacterial formulation designed for hospitals, nursery schools, and modern kitchens.",
    "popularity": 94
  },
  {
    "code": "NP-EXT06",
    "name": "Weatherbond Pro Basalt Grey",
    "brand": "Nippon Paint",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#474D54",
    "lrv": 17,
    "finish": "Weatherbond Pro 12-Year",
    "desc": "Advanced silicone-acrylic resin resisting exterior dirt streaks and water ingress.",
    "popularity": 93
  },
  {
    "code": "IND-M05",
    "name": "Metallic Emulsion Imperial Gold",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#D9B44A",
    "lrv": 52,
    "finish": "Metallic Emulsion Mirror Shimmer",
    "desc": "Water-based interior metallic with ultra-reflective mica flakes for pooja arches and ceiling roses.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "IND-EXT06",
    "name": "Dirtproof Exterior Deep Ochre",
    "brand": "Indigo Paints",
    "family": "Yellows & Ambers",
    "category": "apex_exterior",
    "hex": "#BD8A39",
    "lrv": 35,
    "finish": "Dirtproof & Waterproof Nano Finish",
    "desc": "Nano-engineered coating that sheds dust particles during monsoons, keeping facades clean.",
    "popularity": 92
  },
  {
    "code": "7920",
    "name": "Royale Emerald Forest",
    "brand": "Asian Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#16382B",
    "lrv": 11,
    "finish": "Royale Luxury High Sheen",
    "desc": "Dramatic deep forest green; sets a moody, regal backdrop for gold frames and warm lighting.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "0914",
    "name": "Royale Cream Velvet",
    "brand": "Asian Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F9F5EC",
    "lrv": 89,
    "finish": "Royale Glitz Ultra Luxury",
    "desc": "Teflon-infused crack-resistant cream off-white with smooth eggshell luster.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "8020",
    "name": "Royale Lilac Frost",
    "brand": "Asian Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#D7CAD8",
    "lrv": 66,
    "finish": "Royale Luxury Emulsion",
    "desc": "Subtle pale lilac with silvery undertones, perfect for kids and study rooms.",
    "popularity": 90
  },
  {
    "code": "0512",
    "name": "Royale Sunkissed Amber",
    "brand": "Asian Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#E99B35",
    "lrv": 48,
    "finish": "Royale Shyne Luster",
    "desc": "Deep warm amber tone for welcoming hallways and dining areas.",
    "popularity": 91
  },
  {
    "code": "X130",
    "name": "Apex Ultima Terracotta Clay",
    "brand": "Asian Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#A85138",
    "lrv": 22,
    "finish": "Apex Ultima Protek Duralife",
    "desc": "South Indian temple brick color with 15-year warranty against rain washing.",
    "popularity": 95
  },
  {
    "code": "X210",
    "name": "Apex Ultima Monsoon Mist",
    "brand": "Asian Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#8C979E",
    "lrv": 43,
    "finish": "Apex Ultima Exterior Emulsion",
    "desc": "Cool slate exterior grey shielding concrete parapets from intense sun and mold.",
    "popularity": 93
  },
  {
    "code": "X315",
    "name": "Apex Ultima Desert Dune",
    "brand": "Asian Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#D3BA9E",
    "lrv": 56,
    "finish": "Apex Ultima Weatherproof",
    "desc": "UV-reflective sand finish ideal for exterior villa elevations and perimeter walls.",
    "popularity": 91
  },
  {
    "code": "M006",
    "name": "Royale Play Metallic Bronze Glaze",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#7A5B3E",
    "lrv": 22,
    "finish": "Royale Play Special Effects",
    "desc": "Rich antique bronze glaze with dual-tone crosshatch trowel effect.",
    "popularity": 96
  },
  {
    "code": "M007",
    "name": "Royale Play Stucco Italian Marble",
    "brand": "Asian Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#E8E4DC",
    "lrv": 79,
    "finish": "Royale Play Stucco High Gloss",
    "desc": "Venetian marble lime-putty finish with high-gloss mirror sheen for statement pillars.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "WD-06",
    "name": "WoodTech Teak Natural Matte PU",
    "brand": "Asian Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#744A28",
    "lrv": 16,
    "finish": "WoodTech Aquadur 2K PU Matte",
    "desc": "Non-yellowing clear PU wood coat enhancing Burma teak door grains.",
    "popularity": 93
  },
  {
    "code": "BG-07",
    "name": "Silk Glamor Rose Blush",
    "brand": "Berger Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#D99896",
    "lrv": 48,
    "finish": "Silk Glamor High Emulsion",
    "desc": "Sophisticated dusky rose creating soft romance in master bedroom suites.",
    "popularity": 93
  },
  {
    "code": "BG-08",
    "name": "Silk Glamor Mystic Teal",
    "brand": "Berger Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1D626C",
    "lrv": 18,
    "finish": "Silk Glamor Luxury Sheen",
    "desc": "Lush oceanic peacock blue-green with rich light-reflecting depth.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "BG-09",
    "name": "Silk Glamor Golden Sand",
    "brand": "Berger Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#DEC07C",
    "lrv": 59,
    "finish": "Silk Glamor Luxury Matte",
    "desc": "Warm sunlit ochre adding radiant energy to living halls and dining zones.",
    "popularity": 91
  },
  {
    "code": "BG-10",
    "name": "Silk Breathe Easy Pure Cloud",
    "brand": "Berger Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F7F8F4",
    "lrv": 91,
    "finish": "Silk Breathe Easy Anti-Pollution",
    "desc": "Formaldehyde-absorbing anti-bacterial white ideal for kids bedrooms and senior suites.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "BG-EXT07",
    "name": "WeatherCoat Anti-Dust Sand Dune",
    "brand": "Berger Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#CDB79E",
    "lrv": 52,
    "finish": "WeatherCoat Anti-Dust Technology",
    "desc": "Dust-repellent exterior coating designed for high-traffic highway and urban villas.",
    "popularity": 94
  },
  {
    "code": "BG-EXT08",
    "name": "WeatherCoat Long Life Terracotta Tile",
    "brand": "Berger Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#A34836",
    "lrv": 19,
    "finish": "WeatherCoat Long Life 10-Yr",
    "desc": "Rich architectural terracotta with PU-silicone anti-algal shield.",
    "popularity": 93
  },
  {
    "code": "BG-LX06",
    "name": "Luxol High Gloss Smoke Grey",
    "brand": "Berger Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#5C636B",
    "lrv": 21,
    "finish": "Luxol High Gloss Synthetic Enamel",
    "desc": "Rust-inhibitive mirror gloss enamel for iron safety grilles and spiral staircases.",
    "popularity": 92
  },
  {
    "code": "BG-EC05",
    "name": "Easy Clean Lavender Whisper",
    "brand": "Berger Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#D9D3E0",
    "lrv": 68,
    "finish": "Easy Clean Stain Resistant",
    "desc": "Scrub-resistant pastel lavender making family corridors effortless to wipe clean.",
    "popularity": 89
  },
  {
    "code": "NER-0303",
    "name": "Impressions Blue Mirage",
    "brand": "Kansai Nerolac",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#3E5F7A",
    "lrv": 22,
    "finish": "Impressions Eco Clean Ultra Matte",
    "desc": "Serene slate-blue tone promoting focus and calm in private home libraries.",
    "popularity": 94
  },
  {
    "code": "NER-0403",
    "name": "Impressions Olive Grove",
    "brand": "Kansai Nerolac",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#647055",
    "lrv": 26,
    "finish": "Impressions Eco Clean Silk",
    "desc": "Earthy Mediterranean olive green connecting indoor living with veranda gardens.",
    "popularity": 93
  },
  {
    "code": "NER-0103",
    "name": "Impressions Pearl Ivory",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F8F4EA",
    "lrv": 88,
    "finish": "Impressions HD Luxury",
    "desc": "High-definition micro-fiber white with buttery smooth eggshell touch.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "NER-0503",
    "name": "Beauty Gold Crimson Velvet",
    "brand": "Kansai Nerolac",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#8B2C37",
    "lrv": 14,
    "finish": "Beauty Gold Washable Emulsion",
    "desc": "Opulent deep crimson for dramatic TV feature walls and foyer niches.",
    "popularity": 91
  },
  {
    "code": "NER-EXT07",
    "name": "Excel Total Granite Peak",
    "brand": "Kansai Nerolac",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#62676E",
    "lrv": 24,
    "finish": "Excel Total Exterior Acrylic",
    "desc": "Heavy-duty weather protection against heavy monsoon rains and saline moisture.",
    "popularity": 92
  },
  {
    "code": "NER-EXT08",
    "name": "Excel Mica Marble Ivory Coast",
    "brand": "Kansai Nerolac",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F1EBDD",
    "lrv": 82,
    "finish": "Excel Mica Marble Weatherproof",
    "desc": "Mica flake reinforced exterior paint reflecting 85% of solar heat.",
    "popularity": 95
  },
  {
    "code": "NER-EN06",
    "name": "Synthetic Enamel Teak Lustre",
    "brand": "Kansai Nerolac",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#673F23",
    "lrv": 13,
    "finish": "Synthetic Enamel Super Gloss",
    "desc": "Tough solvent-based enamel for exterior wooden gates and decorative brackets.",
    "popularity": 90
  },
  {
    "code": "DX-0012",
    "name": "Velvet Touch Pearl White",
    "brand": "Dulux",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F4F5F0",
    "lrv": 89,
    "finish": "Velvet Touch Pearl Glo",
    "desc": "Lustrous pearlescent white reflecting gentle shimmer under modern LED cove lights.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "DX-1008",
    "name": "Velvet Touch Midnight Sapphire",
    "brand": "Dulux",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#16283D",
    "lrv": 8,
    "finish": "Velvet Touch Diamond Glo",
    "desc": "Deepest luxury jewel navy; creates majestic presence in high-ceiling dining rooms.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "DX-5030",
    "name": "Velvet Touch Sage Whisper",
    "brand": "Dulux",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#BDC8B8",
    "lrv": 57,
    "finish": "Velvet Touch Diamond Glo",
    "desc": "Dulux Global design palette favorite; pale soothing eucalyptus green for master suites.",
    "popularity": 95
  },
  {
    "code": "DX-3030",
    "name": "Velvet Touch Tuscan Terracotta",
    "brand": "Dulux",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#B75841",
    "lrv": 24,
    "finish": "Velvet Touch Matt Elegance",
    "desc": "Rustic sun-baked clay color creating warm Mediterranean ambiance in family foyers.",
    "popularity": 92
  },
  {
    "code": "DX-7009",
    "name": "Weathershield Powerflexx Basalt Stone",
    "brand": "Dulux",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#4F555C",
    "lrv": 19,
    "finish": "Weathershield Powerflexx Crack-Proof",
    "desc": "Crack-bridging elastomeric exterior coat for architectural villa boundary bands and trims.",
    "popularity": 94
  },
  {
    "code": "DX-2010",
    "name": "Weathershield Coastal Sand",
    "brand": "Dulux",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#DAC8B0",
    "lrv": 61,
    "finish": "Weathershield Powerflexx 12-Yr",
    "desc": "Salt-resistant architectural exterior coating engineered for tropical riverbank climates.",
    "popularity": 93
  },
  {
    "code": "DX-6018",
    "name": "Velvet Touch Plum Royale",
    "brand": "Dulux",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#58364C",
    "lrv": 13,
    "finish": "Velvet Touch Diamond Glo",
    "desc": "Rich plum wine velvet for executive dressing areas and luxury powder rooms.",
    "popularity": 91
  },
  {
    "code": "BO-W04",
    "name": "Calista Opal Sheen",
    "brand": "Birla Opus",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F8F6F2",
    "lrv": 90,
    "finish": "Calista Luxury High Sheen",
    "desc": "Ultra-refined iridescent white from Grasim’s luxury paint line with 10-year surface warranty.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "BO-B04",
    "name": "Calista Adriatic Blue",
    "brand": "Birla Opus",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1E4B6E",
    "lrv": 15,
    "finish": "Calista Luxury Silk",
    "desc": "Vibrant Mediterranean deep sea blue delivering majestic luxury to living room feature walls.",
    "popularity": 94
  },
  {
    "code": "BO-G04",
    "name": "Calista Olive Velvet",
    "brand": "Birla Opus",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#475A48",
    "lrv": 20,
    "finish": "Calista Luxury Matte",
    "desc": "Rich olive botanical shade tailored for contemporary architectural apartments.",
    "popularity": 92
  },
  {
    "code": "BO-Y03",
    "name": "Style Sheen Golden Corn",
    "brand": "Birla Opus",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F3C562",
    "lrv": 63,
    "finish": "Style Sheen Acrylic Emulsion",
    "desc": "Bright golden sunshine hue enlivening breakfast corners and balconies.",
    "popularity": 90
  },
  {
    "code": "BO-EXT05",
    "name": "Prime Exterior Slate Mountain",
    "brand": "Birla Opus",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#535A62",
    "lrv": 21,
    "finish": "Prime Exterior Shield 10-Yr",
    "desc": "Elastomeric weather shield resisting algae growth during heavy coastal monsoons.",
    "popularity": 93
  },
  {
    "code": "BO-EXT06",
    "name": "Prime Exterior Warm Biscuit",
    "brand": "Birla Opus",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#D5C4AD",
    "lrv": 58,
    "finish": "Prime Exterior Weather Guard",
    "desc": "Warm earthy villa facade neutral balancing stone claddings and teak woodwork.",
    "popularity": 91
  },
  {
    "code": "NP-011",
    "name": "Spotless Nxt Anti-Bacterial Sky",
    "brand": "Nippon Paint",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#C1D7E6",
    "lrv": 69,
    "finish": "Spotless Nxt Ultra Washable",
    "desc": "Air-purifying soft sky blue designed for kids bedrooms and modern study areas.",
    "popularity": 93
  },
  {
    "code": "NP-012",
    "name": "Spotless Nxt Coral Sunrise",
    "brand": "Nippon Paint",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#DE8A77",
    "lrv": 44,
    "finish": "Spotless Nxt Stain Repellent",
    "desc": "Invigorating warm coral pink inspiring creativity in craft and family rooms.",
    "popularity": 91
  },
  {
    "code": "NP-013",
    "name": "Spotless Nxt Lemon Glow",
    "brand": "Nippon Paint",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F4DE85",
    "lrv": 75,
    "finish": "Spotless Nxt High Sheen",
    "desc": "Crisp pastel lemon with anti-bacterial silver ion tech for hygienic kitchens.",
    "popularity": 90
  },
  {
    "code": "NP-EXT07",
    "name": "Weatherbond Ultimate Ivory Peak",
    "brand": "Nippon Paint",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#EFEADB",
    "lrv": 82,
    "finish": "Weatherbond Ultimate 15-Yr",
    "desc": "Japanese cross-linking silicone resin resisting micro-cracks and rain streaks.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "NP-EXT08",
    "name": "Weatherbond Pro Ocean Coast",
    "brand": "Nippon Paint",
    "family": "Royal Blues & Cyan",
    "category": "apex_exterior",
    "hex": "#3E667E",
    "lrv": 24,
    "finish": "Weatherbond Pro Anti-Fungal",
    "desc": "Deep marine exterior blue for portico pillars and architectural accents.",
    "popularity": 92
  },
  {
    "code": "NP-EN03",
    "name": "Satin Globe Walnut Wood Enamel",
    "brand": "Nippon Paint",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#4A2A17",
    "lrv": 9,
    "finish": "Satin Globe Premium Enamel",
    "desc": "Satin gloss anti-termite wood enamel for wooden door jambs and louvers.",
    "popularity": 94
  },
  {
    "code": "IND-M06",
    "name": "Metallic Emulsion Ruby Star",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#962A38",
    "lrv": 16,
    "finish": "Metallic Emulsion High Sparkle",
    "desc": "Sparkling ruby red metallic for festive pooja niches and entryway feature arches.",
    "popularity": 95
  },
  {
    "code": "IND-M07",
    "name": "Metallic Emulsion Emerald Jewel",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#1D674A",
    "lrv": 19,
    "finish": "Metallic Emulsion Mica Shimmer",
    "desc": "Glittering jewel green metallic with genuine mica particles.",
    "popularity": 94
  },
  {
    "code": "IND-EXT07",
    "name": "Dirtproof Exterior Granite Charcoal",
    "brand": "Indigo Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#464C54",
    "lrv": 18,
    "finish": "Dirtproof & Waterproof Nano Shield",
    "desc": "Self-cleaning exterior paint preventing road dust adhesion during dry seasons.",
    "popularity": 93
  },
  {
    "code": "IND-EXT08",
    "name": "Dirtproof Exterior Temple Brick",
    "brand": "Indigo Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#A5493A",
    "lrv": 21,
    "finish": "Dirtproof Exterior UV Guard",
    "desc": "Rich heritage brick tone for exterior porticos and boundary pillars.",
    "popularity": 92
  },
  {
    "code": "IND-W03",
    "name": "Bright Ceiling Diamond White",
    "brand": "Indigo Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#FAFDFD",
    "lrv": 94,
    "finish": "Bright Ceiling Ultra Matt",
    "desc": "India’s pioneer ceiling paint with zero-glare non-drip technology.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "JSW-H08",
    "name": "Halo Royal Teal Splendor",
    "brand": "JSW Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#195B65",
    "lrv": 17,
    "finish": "Halo Luxury Matte Silk",
    "desc": "Rich peacock teal combining soothing green with majestic royal blue.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "JSW-H09",
    "name": "Halo Almond Cream",
    "brand": "JSW Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F5EFE3",
    "lrv": 86,
    "finish": "Halo Luxury Silk Sheen",
    "desc": "Warm nourishing cream off-white evoking roasted almonds; perfect whole-home neutral.",
    "popularity": 96
  },
  {
    "code": "JSW-H10",
    "name": "Halo Olive Meadow",
    "brand": "JSW Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#51654E",
    "lrv": 23,
    "finish": "Halo Silk Velvet",
    "desc": "Balanced organic sage-olive tone grounding contemporary open living layouts.",
    "popularity": 92
  },
  {
    "code": "JSW-H11",
    "name": "Halo Terracotta Sunset",
    "brand": "JSW Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#BD583B",
    "lrv": 25,
    "finish": "Halo Luxury Matte",
    "desc": "Warm evening sunset terracotta bringing warmth to dining halls and verandas.",
    "popularity": 94
  },
  {
    "code": "JSW-A04",
    "name": "Aurus Granite Fortress",
    "brand": "JSW Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#3D444B",
    "lrv": 14,
    "finish": "Aurus Luxury Exterior Shield",
    "desc": "Tough charcoal grey for modern villa boundary accents and gate pillars.",
    "popularity": 93
  },
  {
    "code": "JSW-A05",
    "name": "Aurus Desert Pearl",
    "brand": "JSW Paints",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#E2D5C0",
    "lrv": 67,
    "finish": "Aurus Weather Shield 10-Yr",
    "desc": "Solar-reflective beige keeping exterior walls up to 4°C cooler in tropical summer.",
    "popularity": 92
  },
  {
    "code": "JSW-IW04",
    "name": "I-Wash Mint Dew",
    "brand": "JSW Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#D7E9DF",
    "lrv": 77,
    "finish": "I-Wash 100% Scrubbable",
    "desc": "Cooling pastel mint that easily wipes clean from crayon and tea stains.",
    "popularity": 91
  },
  {
    "code": "BP-S07",
    "name": "Shinghar Imperial Emerald",
    "brand": "British Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#1D4E3C",
    "lrv": 15,
    "finish": "Shinghar Luxury Emulsion Matte",
    "desc": "Classic British racing green delivering old-world sophistication to studies and libraries.",
    "popularity": 94
  },
  {
    "code": "BP-S08",
    "name": "Shinghar Victorian Peach",
    "brand": "British Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#E8A793",
    "lrv": 53,
    "finish": "Shinghar Silk Sheen",
    "desc": "Delicate warm peach tone infusing guest bedrooms with hospitality and light.",
    "popularity": 90
  },
  {
    "code": "BP-S09",
    "name": "Shinghar Windsor Gold",
    "brand": "British Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#E5BD58",
    "lrv": 58,
    "finish": "Shinghar Luxury Smooth",
    "desc": "Regal golden ochre for temple niches and grand entrance lobbies.",
    "popularity": 91
  },
  {
    "code": "BP-EC04",
    "name": "Expa Cool Slate Peak",
    "brand": "British Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#5E6770",
    "lrv": 25,
    "finish": "Expa Cool Heat Reflective",
    "desc": "UV-resistant architectural slate grey for parapet walls and parking bay pillars.",
    "popularity": 93
  },
  {
    "code": "BP-EC05",
    "name": "Expa Cool Ivory Coast",
    "brand": "British Paints",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F3EFE3",
    "lrv": 86,
    "finish": "Expa Cool Elastomeric",
    "desc": "High SRI (Solar Reflectance Index) white cutting AC power bills on villa roofs.",
    "popularity": 95
  },
  {
    "code": "BP-24C03",
    "name": "24 Carat Oxford Blue Enamel",
    "brand": "British Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#172B4D",
    "lrv": 10,
    "finish": "24 Carat Super Gloss Enamel",
    "desc": "High-build synthetic gloss enamel for compound gates and window grilles.",
    "popularity": 92
  },
  {
    "code": "SH-08",
    "name": "Signature Mint Breeze",
    "brand": "Shalimar Paints",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#CCE3D6",
    "lrv": 73,
    "finish": "Signature Velvet Sheen",
    "desc": "Cool refreshing pale mint from India’s historic 1902 paint manufacturer.",
    "popularity": 90
  },
  {
    "code": "SH-11",
    "name": "Signature Coral Bloom",
    "brand": "Shalimar Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#DB7D6F",
    "lrv": 41,
    "finish": "Signature Luxury Emulsion",
    "desc": "Warm terracotta-coral for welcoming living rooms and dining alcoves.",
    "popularity": 89
  },
  {
    "code": "SH-13",
    "name": "Weather Pro Arctic Shield",
    "brand": "Shalimar Paints",
    "family": "Whites & Creams",
    "category": "apex_exterior",
    "hex": "#F6F6F0",
    "lrv": 89,
    "finish": "Weather Pro Anti-Dirt Exterior",
    "desc": "Micro-crystalline exterior white repelling monsoon algae and damp patches.",
    "popularity": 93
  },
  {
    "code": "SH-14",
    "name": "Superlac Signal Red Enamel",
    "brand": "Shalimar Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#A12224",
    "lrv": 14,
    "finish": "Superlac High Gloss Enamel",
    "desc": "Tough rust-preventive high gloss enamel for metal pillars and safety gates.",
    "popularity": 92
  },
  {
    "code": "SH-15",
    "name": "Superlac Forest Green Enamel",
    "brand": "Shalimar Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#1B472D",
    "lrv": 12,
    "finish": "Superlac Synthetic High Gloss",
    "desc": "Durable anti-corrosive green for wrought iron balconies and water tank stands.",
    "popularity": 91
  },
  {
    "code": "SW-7004",
    "name": "Snowbound",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#EDEBE6",
    "lrv": 83,
    "finish": "Emerald Matte / Satin",
    "desc": "Crisp soft white with a subtle warm grey undertone; eliminates harsh glare in sunlit rooms.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "SW-7016",
    "name": "Mindful Gray",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#BCB6AC",
    "lrv": 48,
    "finish": "Emerald Interior Matte",
    "desc": "Mid-tone warm gray with zero green or purple undertones; ideal whole-house wall neutral.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "SW-7043",
    "name": "Worldly Gray",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#CEC9BE",
    "lrv": 57,
    "finish": "Duration Home Satin",
    "desc": "Warm modern greige that shifts gracefully between daylight and evening warm lamps.",
    "popularity": 96
  },
  {
    "code": "SW-7042",
    "name": "Shoji White",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#E6DFD3",
    "lrv": 74,
    "finish": "Cashmere Flat Enamel",
    "desc": "Japanese lantern inspired warm greige-white; cozy, creamy, and grounding.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "SW-6205",
    "name": "Stardew",
    "brand": "Sherwin-Williams",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#9AA7B1",
    "lrv": 43,
    "finish": "SuperPaint Velvet",
    "desc": "Gentle denim slate blue bringing peaceful coastal retreat character to bedrooms.",
    "popularity": 95
  },
  {
    "code": "SW-6228",
    "name": "Refagating Teal",
    "brand": "Sherwin-Williams",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#3E6B75",
    "lrv": 23,
    "finish": "Emerald Luxury Matte",
    "desc": "Sophisticated botanical teal creating bold statement walls in modern living rooms.",
    "popularity": 94
  },
  {
    "code": "SW-9165",
    "name": "Gossamer Veil",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D7D2C7",
    "lrv": 62,
    "finish": "Duration Home Matte",
    "desc": "Airy neutral with whisper of taupe; brightens dim hallways without looking sterile.",
    "popularity": 95
  },
  {
    "code": "SW-6243",
    "name": "Distance Blue",
    "brand": "Sherwin-Williams",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#4A6274",
    "lrv": 21,
    "finish": "Emerald Interior Satin",
    "desc": "Dusty navy blue evoking distant mountain ranges; popular for home offices.",
    "popularity": 93
  },
  {
    "code": "SW-7675",
    "name": "Seal Skin",
    "brand": "Sherwin-Williams",
    "family": "Greys & Charcoals",
    "category": "wood_metal",
    "hex": "#383431",
    "lrv": 6,
    "finish": "Emerald Urethane Trim Enamel",
    "desc": "Deep warm espresso charcoal; ultra-chic for entry doors and custom cabinetry.",
    "popularity": 95
  },
  {
    "code": "SW-9133",
    "name": "Mary Jade",
    "brand": "Sherwin-Williams",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#6A7D70",
    "lrv": 28,
    "finish": "Emerald Interior Matte",
    "desc": "Historic herbal green bridging antique teak woods with modern interiors.",
    "popularity": 93
  },
  {
    "code": "BM-OC52",
    "name": "Gray Owl",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#D4D5CE",
    "lrv": 66,
    "finish": "Regal Select Matte / Eggshell",
    "desc": "Benjamin Moore’s most versatile light warm gray; delivers clean airy sophistication.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "BM-HC169",
    "name": "Coventry Gray",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#9FA2A1",
    "lrv": 38,
    "finish": "Aura Matte",
    "desc": "Medium neutral grey with soft silver undertones; anchors formal dining rooms and hallways.",
    "popularity": 96
  },
  {
    "code": "BM-HC144",
    "name": "Palladian Blue",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#C0D2CC",
    "lrv": 61,
    "finish": "Regal Select Satin",
    "desc": "Beloved coastal blue-green with soft mother-of-pearl luminescence for verandas.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "BM-OC130",
    "name": "Cloud White",
    "brand": "Benjamin Moore",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F4EFE6",
    "lrv": 85,
    "finish": "Aura Luxury Sheen",
    "desc": "Classic, timeless warm white that flatters woodwork, crown moldings, and open plans.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "BM-OC23",
    "name": "Classic Gray",
    "brand": "Benjamin Moore",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#E5E3DC",
    "lrv": 74,
    "finish": "Regal Select Eggshell",
    "desc": "Barely-there pale greige white providing ultra-soft background for colorful art and rugs.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "BM-HC160",
    "name": "Knoxville Gray",
    "brand": "Benjamin Moore",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#516362",
    "lrv": 21,
    "finish": "Aura Interior Matte",
    "desc": "Deep moody teal-green with slate undertones; a designer favorite for cozy dens.",
    "popularity": 95
  },
  {
    "code": "BM-2062-20",
    "name": "Gentleman’s Gray",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#273F4F",
    "lrv": 11,
    "finish": "Regal Select Flat",
    "desc": "Rich masculine navy with deep teal complexity; commands luxury on fireplace feature walls.",
    "popularity": 96,
    "isPopular": true
  },
  {
    "code": "BM-AF690",
    "name": "Metropolitan",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#C7CBCB",
    "lrv": 59,
    "finish": "Aura Eggshell",
    "desc": "Benjamin Moore Color of the Year; contemplative, stylish neutral gray for modern lofts.",
    "popularity": 95
  },
  {
    "code": "BM-2112-10",
    "name": "Black Beauty",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "wood_metal",
    "hex": "#232223",
    "lrv": 4,
    "finish": "Advance Satin Enamel",
    "desc": "Rich velvet black with subtle warm undertones; gorgeous on kitchen islands and French doors.",
    "popularity": 96
  },
  {
    "code": "BM-2144-30",
    "name": "Rosemary Green",
    "brand": "Benjamin Moore",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#6B7A68",
    "lrv": 27,
    "finish": "Regal Select Matte",
    "desc": "Fragrant herb green connecting indoor living with lush patio and garden views.",
    "popularity": 93
  },
  {
    "code": "BO-P05",
    "name": "Calista Soft Primrose",
    "brand": "Birla Opus",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F9E8B2",
    "lrv": 79,
    "finish": "Calista Luxury High Sheen",
    "desc": "Luminous light primrose cream for sun-dappled living corridors and breakfast rooms.",
    "popularity": 92
  },
  {
    "code": "BO-R06",
    "name": "Calista Terracotta Rose",
    "brand": "Birla Opus",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#C86D58",
    "lrv": 32,
    "finish": "Calista Luxury Matte",
    "desc": "Contemporary terracotta rose blending warm earthen clay with sophisticated muted red.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "BO-G07",
    "name": "Style Sheen Jade Ripple",
    "brand": "Birla Opus",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#31735C",
    "lrv": 19,
    "finish": "Style Sheen Acrylic Emulsion",
    "desc": "Serene jewel jade green accentuating TV unit wood panelling and brass inlays.",
    "popularity": 91
  },
  {
    "code": "BO-EXT08",
    "name": "Prime Exterior Kaveri Sand",
    "brand": "Birla Opus",
    "family": "Beiges & Earth",
    "category": "apex_exterior",
    "hex": "#C9B69A",
    "lrv": 52,
    "finish": "Prime Exterior Shield 10-Yr",
    "desc": "Riverbank sand tone designed to withstand severe Tamil Nadu solar UV without fading.",
    "popularity": 93
  },
  {
    "code": "NP-014",
    "name": "Spotless Nxt Lavender Cloud",
    "brand": "Nippon Paint",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#CDC3D5",
    "lrv": 62,
    "finish": "Spotless Nxt Ultra Washable",
    "desc": "Anti-bacterial lavender mist bringing restful tranquility to bedrooms and nursery spaces.",
    "popularity": 92
  },
  {
    "code": "NP-015",
    "name": "Spotless Nxt Japanese Zen Tea",
    "brand": "Nippon Paint",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#8C9B85",
    "lrv": 35,
    "finish": "Spotless Nxt Luxury Matte",
    "desc": "Organic matcha green tone evoking tranquil Japanese bamboo gardens.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "NP-016",
    "name": "Breeze Cotton Whisper",
    "brand": "Nippon Paint",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F9F8F2",
    "lrv": 91,
    "finish": "Breeze Interior Emulsion",
    "desc": "Airy cotton off-white with smooth roller flow for expansive living hall walls.",
    "popularity": 96
  },
  {
    "code": "NP-EXT09",
    "name": "Weatherbond Pro Fort Rock",
    "brand": "Nippon Paint",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#525963",
    "lrv": 20,
    "finish": "Weatherbond Pro 12-Yr",
    "desc": "Anti-algal granite exterior grey built for extreme tropical rainfall and heat cycles.",
    "popularity": 93
  },
  {
    "code": "NP-EN04",
    "name": "Satin Globe Signal Red Enamel",
    "brand": "Nippon Paint",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#962326",
    "lrv": 13,
    "finish": "Satin Globe Premium Enamel",
    "desc": "Brilliant mirror gloss rust-resistant enamel for metal safety gates and railing trims.",
    "popularity": 90
  },
  {
    "code": "IND-M08",
    "name": "Metallic Emulsion Royal Amethyst",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#643268",
    "lrv": 15,
    "finish": "Metallic Emulsion High Sparkle",
    "desc": "Glittering amethyst purple with mica flakes for decorative bedroom alcoves.",
    "popularity": 94
  },
  {
    "code": "IND-M09",
    "name": "Metallic Emulsion Champagne Gold",
    "brand": "Indigo Paints",
    "family": "Textures & Metallics",
    "category": "textures",
    "hex": "#D5BE88",
    "lrv": 57,
    "finish": "Metallic Emulsion Mirror Shimmer",
    "desc": "Subtle champagne sparkle reflecting chandelier illumination across high ceilings.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "IND-W04",
    "name": "Bright Ceiling Pearl Frost",
    "brand": "Indigo Paints",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#F6F9FA",
    "lrv": 93,
    "finish": "Bright Ceiling Non-Drip Flat",
    "desc": "Anti-splatter, high-opacity pure ceiling coat maximizing room height perception.",
    "popularity": 96
  },
  {
    "code": "JSW-H12",
    "name": "Halo Plum Velvet",
    "brand": "JSW Paints",
    "family": "Purples & Lavenders",
    "category": "royale_interior",
    "hex": "#4A2846",
    "lrv": 10,
    "finish": "Halo Luxury Matte Silk",
    "desc": "Opulent midnight plum wine for moody formal living dining rooms and media salons.",
    "popularity": 93
  },
  {
    "code": "JSW-H13",
    "name": "Halo Saffron Marigold",
    "brand": "JSW Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#F2A832",
    "lrv": 53,
    "finish": "Halo Silk Sheen",
    "desc": "Auspicious South Indian temple festival gold for entrance foyers and pooja rooms.",
    "popularity": 95,
    "isPopular": true
  },
  {
    "code": "JSW-A06",
    "name": "Aurus Rockfort Slate",
    "brand": "JSW Paints",
    "family": "Greys & Charcoals",
    "category": "apex_exterior",
    "hex": "#5B6269",
    "lrv": 24,
    "finish": "Aurus Luxury Exterior Shield",
    "desc": "Granite slate exterior coat designed to withstand river humidity and harsh UV.",
    "popularity": 92
  },
  {
    "code": "BP-S10",
    "name": "Shinghar Cashmere Rose",
    "brand": "British Paints",
    "family": "Terracottas & Reds",
    "category": "royale_interior",
    "hex": "#D48C84",
    "lrv": 43,
    "finish": "Shinghar Luxury Emulsion Matte",
    "desc": "Comforting cashmere pink-rose adding warmth to master bedroom headboard walls.",
    "popularity": 91
  },
  {
    "code": "BP-S11",
    "name": "Shinghar Colonial Navy",
    "brand": "British Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#162C47",
    "lrv": 9,
    "finish": "Shinghar Silk Sheen",
    "desc": "Traditional colonial navy delivering deep architectural character to executive studies.",
    "popularity": 94,
    "isPopular": true
  },
  {
    "code": "BP-EC06",
    "name": "Expa Cool Chettinad Terracotta",
    "brand": "British Paints",
    "family": "Terracottas & Reds",
    "category": "apex_exterior",
    "hex": "#B54C37",
    "lrv": 21,
    "finish": "Expa Cool Heat Reflective",
    "desc": "Iconic heritage red clay exterior coating reflecting solar heat from exposed parapets.",
    "popularity": 93
  },
  {
    "code": "SH-16",
    "name": "Signature Regal Ochre",
    "brand": "Shalimar Paints",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#DBA042",
    "lrv": 49,
    "finish": "Signature Luxury Emulsion",
    "desc": "Classic golden ochre from India’s historic 1902 paint house for grand entrance arches.",
    "popularity": 90
  },
  {
    "code": "SH-17",
    "name": "Signature Royal Marine",
    "brand": "Shalimar Paints",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#183857",
    "lrv": 11,
    "finish": "Signature Velvet Sheen",
    "desc": "Deep marine navy providing crisp contrast against white ceilings and teak door trims.",
    "popularity": 92
  },
  {
    "code": "SH-18",
    "name": "Weather Pro Desert Gold",
    "brand": "Shalimar Paints",
    "family": "Yellows & Ambers",
    "category": "apex_exterior",
    "hex": "#C79A4E",
    "lrv": 43,
    "finish": "Weather Pro Anti-Dirt Exterior",
    "desc": "Weather-resistant golden sand exterior finish preventing monsoon algae staining.",
    "popularity": 91
  },
  {
    "code": "SH-19",
    "name": "Superlac Pure White Gloss Enamel",
    "brand": "Shalimar Paints",
    "family": "Wood & Enamel",
    "category": "wood_metal",
    "hex": "#F8FAF9",
    "lrv": 93,
    "finish": "Superlac High Gloss Enamel",
    "desc": "Chip-resistant white enamel for bathroom doors, window frames, and grilles.",
    "popularity": 94
  },
  {
    "code": "SW-6230",
    "name": "Rainstorm Navy",
    "brand": "Sherwin-Williams",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#1A3345",
    "lrv": 9,
    "finish": "Emerald Interior Matte",
    "desc": "Dramatic oceanic indigo blue creating mood and depth in home theaters and dens.",
    "popularity": 96
  },
  {
    "code": "SW-7037",
    "name": "Balanced Beige",
    "brand": "Sherwin-Williams",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#C5BCAC",
    "lrv": 51,
    "finish": "Duration Home Satin",
    "desc": "The perfect warm transition neutral bridging light trim and dark wood furnishings.",
    "popularity": 97,
    "isPopular": true
  },
  {
    "code": "SW-6211",
    "name": "Rainwashed",
    "brand": "Sherwin-Williams",
    "family": "Greens & Sages",
    "category": "royale_interior",
    "hex": "#BDCEC7",
    "lrv": 59,
    "finish": "Cashmere Flat Enamel",
    "desc": "Beloved pale seafoam green-blue bringing coastal morning light to bedrooms.",
    "popularity": 98,
    "isPopular": true
  },
  {
    "code": "SW-9109",
    "name": "Natural Linen",
    "brand": "Sherwin-Williams",
    "family": "Whites & Creams",
    "category": "royale_interior",
    "hex": "#E7DEC9",
    "lrv": 73,
    "finish": "Emerald Interior Matte",
    "desc": "Textured woven linen off-white delivering organic softness to open-plan living rooms.",
    "popularity": 96
  },
  {
    "code": "BM-2139-30",
    "name": "Manhattan Mist",
    "brand": "Benjamin Moore",
    "family": "Greys & Charcoals",
    "category": "royale_interior",
    "hex": "#B2B7AE",
    "lrv": 46,
    "finish": "Regal Select Eggshell",
    "desc": "Quiet sophisticated silvery sage-grey favored by Manhattan interior design studios.",
    "popularity": 96
  },
  {
    "code": "BM-AF540",
    "name": "Constellation Blue",
    "brand": "Benjamin Moore",
    "family": "Royal Blues & Cyan",
    "category": "royale_interior",
    "hex": "#D0DFE5",
    "lrv": 72,
    "finish": "Aura Matte",
    "desc": "Airy celestial powder blue bringing light into morning rooms and nursery ceilings.",
    "popularity": 95
  },
  {
    "code": "BM-OC11",
    "name": "Clay Beige",
    "brand": "Benjamin Moore",
    "family": "Beiges & Earth",
    "category": "royale_interior",
    "hex": "#D7CEBE",
    "lrv": 59,
    "finish": "Regal Select Matte",
    "desc": "Earthy warm stone greige providing grounded calm in large double-height foyers.",
    "popularity": 95
  },
  {
    "code": "BM-AF380",
    "name": "Venetian Gold",
    "brand": "Benjamin Moore",
    "family": "Yellows & Ambers",
    "category": "royale_interior",
    "hex": "#DEAF52",
    "lrv": 52,
    "finish": "Aura Luxury Sheen",
    "desc": "Opulent golden ochre reminiscent of Renaissance Venice, perfect for library niches.",
    "popularity": 93
  }
];

/**
 * Calculates simulated computerized dealer tinting recipe (ml drops per 1L base)
 */
export function calculateTintRecipe(hex, lrv = 50) {
  const cleanHex = (hex || '#808080').replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) || 128;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 128;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 128;

  // Base selection by LRV
  let baseType = 'White Base 01 (Deep TiO2)';
  if (lrv < 35) {
    baseType = 'Ultra Deep Base 04 (Clear Base)';
  } else if (lrv < 65) {
    baseType = 'Medium Base 02 (Balanced)';
  }

  // Simulated colorant drops in milliliters for 1 Liter can
  const yellowOxide = Math.max(0, Math.round(((255 - b) * (r / 255) * 0.12) * 10) / 10);
  const fastRed = Math.max(0, Math.round(((r - g) > 0 ? (r - g) * 0.14 : 0) * 10) / 10);
  const phthaloBlue = Math.max(0, Math.round(((b - r) > 0 ? (b - r) * 0.15 : 0) * 10) / 10);
  const phthaloGreen = Math.max(0, Math.round(((g - r) > 0 && (g - b) > 0 ? (g - Math.max(r, b)) * 0.13 : 0) * 10) / 10);
  const lampBlack = Math.max(0, Math.round(((255 - Math.max(r, g, b)) * 0.08) * 10) / 10);

  return {
    baseType,
    coverageSqFtPerLiter: '130 - 150 sq ft (2 Coats)',
    dilutionWater: '400 ml clean potable water per 1 Liter paint',
    colorants: [
      { name: 'Yellow Oxide (YO)', ml: yellowOxide || 1.2 },
      { name: 'Fast Red (FR)', ml: fastRed || 0.8 },
      { name: 'Phthalo Blue (PB)', ml: phthaloBlue || 0.4 },
      { name: 'Phthalo Green (PG)', ml: phthaloGreen || 0.2 },
      { name: 'Lamp Black (LB)', ml: lampBlack || 1.5 },
    ],
  };
}
