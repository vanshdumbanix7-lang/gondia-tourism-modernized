// Authoritative, factual FAQ entries used both for visible AEO sections
// and FAQPage JSON-LD structured data.
export const GONDIA_FAQS = [
  {
    question: 'What is Gondia famous for in Maharashtra?',
    answer:
      'Gondia, located in northeastern Maharashtra (Vidarbha), is known as the "Rice City of Maharashtra" due to its extensive paddy cultivation and rice mills. For travellers, it is famous for dense forests, Navegaon National Park, Nagzira Wildlife Sanctuary, Itiadoh Dam, Kachargadh Caves, and monsoon waterfalls.',
  },
  {
    question: 'What is the best time to visit Gondia?',
    answer:
      'Monsoon (July to September) is the best season to see Gondia’s waterfalls such as Godri Waterfall and Hazra Falls in full flow. Winter (October to February) brings cool, comfortable weather ideal for jungle safaris, birdwatching at Navegaon Lake, and forest walks. Summer (March to June) is suited for early-morning lake visits.',
  },
  {
    question: 'Which are the top wildlife sanctuaries and nature spots near Gondia?',
    answer:
      'Top nature and wildlife attractions include Navegaon National Park, Nagzira Wildlife Sanctuary, New Nagzira Tiger Reserve, Itiadoh Dam, Navegaon Lake Forest Area, and the ancient Kachargadh Caves.',
  },
  {
    question: 'How do I reach Gondia by train or air?',
    answer:
      'Gondia Junction is a major railway hub on the Howrah–Nagpur–Mumbai rail corridor with direct trains from major Indian cities. By air, travellers commonly fly into Dr. Babasaheb Ambedkar International Airport in Nagpur (around 130–145 km away by road) or check regional connectivity via Gondia’s Birsi Airport.',
  },
  {
    question: 'Are there family-friendly fun parks and hotels in Gondia?',
    answer:
      'Yes. Families can visit water and agro parks such as Bhimson’s Agro Park, Malay Farms, Flamingo Water Park, Kohmara Aqua Adventure Water Park, and Aqua Village. Gondia town also offers budget, mid-range, and lakeside stays listed on our Hotels directory.',
  },
]

export function buildFaqSchema(faqs = GONDIA_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}
