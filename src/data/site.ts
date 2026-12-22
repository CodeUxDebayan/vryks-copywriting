/**
 * Everything the copy document left in [brackets] lives here.
 * null or [] means "not supplied yet": the site leaves it out instead of inventing it.
 */
export const site = {
  contactEmail: 'contact@vryks.com' as string | null,
  /** URL that accepts the booking form as a POST (Formspree, your own API...). */
  formEndpoint: null as string | null,
  /** e.g. "one working day" */
  responseTime: null as string | null,
  budgetBands: [] as string[],
  urls: {
    marketing: 'https://marketing.vryks.com' as string | null,
    design: 'https://design.vryks.com' as string | null,
    website: 'https://website.vryks.com' as string | null,
    ads: 'https://ads.vryks.com' as string | null,
    scripting: 'https://scripting.vryks.com' as string | null,
    studio: 'https://vryks.com' as string | null,
  },
  /** Black-on-transparent SVG or PNG files in /public/logos */
  clientLogos: [] as { name: string; src: string }[],
  testimonials: [] as { quote: string; name: string; role: string; brand: string }[],
  results: [] as { number: string; measured: string }[],
};

export interface CaseStudy {
  slug: string; title: string; description: string; result: string;
  brandType: string; market: string; wrote: string; keyNumber: string;
  before: string; wrong: string; decided: string; pieces: string;
  metrics: { name: string; before: string; after: string; period: string }[];
  testimonial?: { quote: string; name: string; role: string; brand: string };
}
/** Add a case and its page, card and "Next case" link appear by themselves. */
export const cases: CaseStudy[] = [];

export const nav = [
  { href: '/what-we-write', label: 'What we write', photo: 'hands-typewriter', line: 'Below is everything we write, and the job each piece has to do.' },
  { href: '/scripts', label: 'Scripts', photo: 'cinema', line: 'Three seconds to stop them. Thirty to sell them.' },
  { href: '/how-we-write', label: 'How we write', photo: 'metal-type', line: 'Good copy is mostly decided before anyone writes it.' },
  { href: '/work', label: 'Work', photo: 'newsboy', line: 'Judge us by the first line.' },
  { href: '/work-with-us', label: 'Work with us', photo: 'newsroom', line: 'One project, a monthly writing desk, or writers inside your team.' },
  { href: '/faq', label: 'FAQ', photo: 'telephone', line: 'Questions people ask before they hire a writer.' },
  { href: '/supplement', label: 'The Supplement', photo: 'reader-peek', line: 'The parts of the paper you read first.' },
  { href: '/start', label: 'Start', photo: 'stilllife', line: "Send us the page you're least proud of." },
];

export const banned = ['delve','realm','harness','unlock','leverage','synergy','seamless','robust','elevate','streamline','supercharge','game-changer','cutting-edge','revolutionise','transformative','pivotal','testament','foster','empower','holistic','frictionless','unparalleled','groundbreaking','data-driven','scalable','intuitive','disruptive','curated','bespoke','crafted','solutions','ninja','one-stop shop','take your brand to the next level'];

export const steps = [
  { name: 'Brief', photo: 'telephone', text: "One message from us, asking only what we can't find out ourselves." },
  { name: 'Research', photo: 'newsroom', film: 'reading', text: 'The human truth, the audience, the market, the competition. Every fact checked against a source before it goes near a draft.' },
  { name: 'Structure and hooks', photo: 'metal-type', text: 'The argument first, then the sentences. Every opener tested against our library of 1,819 hooks and the views each one earned.' },
  { name: 'Voice', photo: 'shirt', text: "Written in your voice, from a voice card we build with you: how you sound, and what you'd never say." },
  { name: 'Draft and check', photo: 'hands-typewriter', film: 'typing', text: 'Three versions, each a different strategy. Then 35 checks: facts, voice, banned words, reading level, the hook, the ask.' },
  { name: 'Deliver', photo: 'press', text: 'Clean copy, ready for design. Sources and notes in a separate file, so nothing stray lands on your page.' },
];

export const homeFaq = [
  { q: "What's the difference between copywriting and content writing?", a: 'Copywriting asks the reader to act: buy, book, sign up or reply. Content writing teaches, explains or entertains, so the reader trusts you before you ask. Most brands need both, and we tell you which one a page needs.' },
  { q: 'Do you use AI?', a: 'Yes, for research and speed, the way a writer uses a library. Every line you receive is chosen, edited and checked by a person. We never use AI to invent facts, quotes or results.' },
  { q: 'Can you write in my voice?', a: "Yes. Before we write for a new brand, we build a voice card with you: how you sound, what you'd never say, the words you own. Every draft is checked against it." },
  { q: 'Who owns the copy?', a: 'You do. Once the work is paid for, the words are yours to use anywhere.' },
  { q: 'How does pricing work?', a: "There's no price list. After the Working Session, you get a written scope and price for the job you actually have, before anything starts." },
];

export const faq = [
  { q: "What's the difference between copywriting and content writing?", a: 'Copywriting asks the reader to act: buy, book, sign up or reply. Content writing teaches, explains or entertains, so the reader trusts you before you ask. Most brands need both. VRYKS Copy writes both and tells you which one a page needs.' },
  { q: 'Are you an agency?', a: 'No. VRYKS is a creative and media studio. Writers, designers, filmmakers and developers work under one roof, so your words never wait on another supplier.' },
  { q: 'Do you use AI?', a: 'Yes, for research and speed, the way a writer uses a library. Every line you receive is chosen, edited and checked by a person, against our 35 checks and our banned list. We never use AI to invent facts, quotes or results.' },
  { q: 'Can you write in my voice?', a: "Yes. Before we write for a new brand, we build a voice card with you: how you sound, what you'd never say, the words you own. Every draft is checked against it. For founders, we also study what you've already written and said." },
  { q: 'How many revisions do I get?', a: "It's set out in your written scope before we start. Because the research and the voice card come first, most drafts need refining, not rewriting." },
  { q: 'Who owns the copy?', a: 'You do. Once the work is paid for, the words are yours to use anywhere.' },
  { q: 'How long does it take?', a: "It depends on the job. A set of ads and a ten-page website aren't the same brief. Your timeline is agreed in writing before we start." },
  { q: 'Do you write SEO content?', a: 'Yes. We write pages and articles to rank on Google and to be quoted in AI answers from Google AI Overviews, ChatGPT search, Perplexity, Gemini and Copilot. Every piece is written for a person first.' },
  { q: 'Do you check facts?', a: 'Every fact, figure and quote is checked against a source before it goes into a draft. Sources travel in a separate file, so your copy stays clean and stays true.' },
  { q: 'Which languages do you write in?', a: 'English, Hindi, Bengali, Arabic, French and Spanish, with vetted partners for German, Russian, Japanese and Mandarin.' },
  { q: 'Can you also design it, film it or run the ads?', a: 'Yes. The VRYKS studio designs, films and builds, and VRYKS Marketing runs the channels. One brief can cover all of it.' },
  { q: 'Can I hire you for one small piece?', a: "Usually as part of a project or a monthly writing desk, where we can do it properly. If a piece is too small for us to do well, we'll tell you on the call." },
];

export const wontDo = ['Invent a statistic, a testimonial or a quote.', "Copy a competitor's words, examples or data.", "Fake urgency that isn't real.", "Hand you a draft we wouldn't sign."];

export const openers = [
  { line: 'Photoshop now takes orders.', format: 'Carousel' },
  { line: "Rampur's new brand idea is just two numbers.", format: 'Carousel' },
  { line: "The NHL's ice logos aren't real.", format: 'Carousel' },
  { line: "GTA VI's $3.79 billion day started with silence.", format: 'Carousel' },
  { line: 'Maybelline just added two full stops to one of the most famous lines in advertising.', format: 'Reel script' },
];
