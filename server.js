require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.get('/', (req, res) => {
  res.json({ status: 'NeighborFrame MCP Server is running' });
});

app.post('/generate-design', async (req, res) => {
  try {
    const {
      communityName,
      location,
      yearFounded,
      description,
      threeWords,
      mostImportantThing,
      people,
      events,
      photos
    } = req.body;

    const prompt = `You are a documentary design director and creative writer. Analyze this community data and make design decisions. Return ONLY valid JSON with no extra text, no markdown, no code blocks.

COMMUNITY DATA:
Name: ${communityName}
Location: ${location}
Year Founded: ${yearFounded}
Description: ${description}
Three words: ${threeWords}
Most important thing: ${mostImportantThing}
Number of people: ${people.length}
Number of events: ${events.length}
Number of photos: ${photos.length}

PALETTE RULES:
Choose A if description contains words like legacy, family, tradition, roots, history, heritage, faith.
Choose B if description contains words like city, movement, change, youth, technology, activism, future.
Choose C if description contains words like land, environment, parks, water, nature, farming, conservation.
Choose D if description contains words like culture, art, music, celebration, dance, diaspora, creative.

PALETTE HEX VALUES:
A: primary #5C2E1A, secondary #FAF0E6, accent #C9961A, text #3D1E0F
B: primary #1B2A4A, secondary #F4F7FB, accent #1E6FD9, text #1A2535
C: primary #1F3D2A, secondary #F5EDD8, accent #C45E1A, text #1A2E1E
D: primary #3B1756, secondary #FFF8F0, accent #D4B800, text #2A0E3A

LAYOUT RULE:
If people.length is highest put people first after hero.
If events.length is highest or yearFounded is before 1970 put timeline first after hero.
If photos.length is 8 or more put photos first after hero.
Default order if equal: people then timeline then photos.

Return exactly this JSON and nothing else:
{
  "palette": "A",
  "paletteHex": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "text": "#hex"
  },
  "paletteReason": "one sentence explaining why this palette fits",
  "tagline": "one powerful emotionally resonant sentence capturing this community",
  "openingQuote": "most powerful quote from people data or one original sentence written in the voice of this community",
  "openingQuoteAttribution": "name and role if from people data or empty string if original",
  "layoutOrder": ["hero", "people", "timeline", "photos"],
  "chapterTitles": {
    "people": "two to three evocative words",
    "timeline": "two to three evocative words",
    "photos": "two to three evocative words"
  },
  "heroSubheadline": "Location · Est. Year formatted string",
  "closingStatement": "one final sentence honoring this community like the last line of a documentary"
}`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1024
    });

    const text = response.choices[0].message.content;
    const clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean);
    res.json({ success: true, design: parsed });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`NeighborFrame MCP Server running on port ${PORT}`);
});