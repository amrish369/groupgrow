export type CategoryFaq = { question: string; answer: string };

export type CategorySeoContent = {
  intro: string;
  intent: string;
  safety: string;
  faqs: CategoryFaq[];
  relatedSlugs: string[];
};

const seoBySlug: Record<string, CategorySeoContent> = {
  entertainment: {
    intro: "Explore public entertainment communities for fan conversations, performances, comedy and pop culture. Compare each listing's platform, language and description before joining.",
    intent: "entertainment Telegram groups, Indian entertainment WhatsApp communities, movie discussion groups",
    safety: "Choose communities with a clear topic and respectful rules. Avoid listings that promise copyrighted downloads, ask for payment to join, or redirect away from the official platform.",
    faqs: [
      { question: "What can I find in entertainment communities?", answer: "Listings may cover fan discussions, comedy, music, television and other public entertainment topics. Read each community description to check that it matches your interests." },
      { question: "How do I choose a safe entertainment group?", answer: "Review its public description, rules and platform before joining. Never share login codes, payment details or personal information with group members." },
      { question: "Are these communities run by GroupGrow?", answer: "No. Groups and channels are operated by their own admins. GroupGrow provides directory listings and does not control their content." },
    ],
    relatedSlugs: ["movies-tv", "anime-manga", "music-audio", "memes-comedy"],
  },
  "education-study": {
    intro: "Find public study and education communities for exam preparation, peer discussion, language practice and learning resources. Check the listing details to find a group that fits your subject and study level.",
    intent: "education Telegram groups, study WhatsApp groups, competitive exam Telegram groups, learning communities",
    safety: "Check that shared resources are lawful and relevant to your syllabus. Treat exam guarantees, paid admission claims and requests for sensitive student information with caution.",
    faqs: [
      { question: "Can I find exam-preparation groups here?", answer: "Education listings may include exam preparation and subject-focused communities. Review each description and confirm that information is current for your exam." },
      { question: "Are learning resources in groups verified?", answer: "GroupGrow does not verify every resource shared by community members. Check sources and respect copyright before using or sharing materials." },
      { question: "How can I find a relevant study community?", answer: "Compare the community description, platform and language. Use the filters above to narrow listings and review the detail page before joining." },
    ],
    relatedSlugs: ["jobs-careers", "language-learning", "technology-ai", "science-research"],
  },
  gaming: {
    intro: "Browse public gaming and esports communities for player discussion, team play, game updates and fan communities. Check the listing description for the specific game, region and language.",
    intent: "gaming Telegram groups India, esports communities, BGMI and Free Fire groups, Minecraft communities",
    safety: "Use official game channels for account or payment support. Never share passwords, one-time codes or account recovery details, and be cautious of trades or giveaways that require upfront payment.",
    faqs: [
      { question: "Can I find a group for a specific game?", answer: "Some listings focus on particular games or esports. Search the community names and descriptions and check the detail page for its stated focus." },
      { question: "Are gaming giveaways or trades guaranteed to be safe?", answer: "No. Listings are not endorsements. Verify offers independently and never share credentials or pay to claim an unexpected prize." },
      { question: "Does GroupGrow host the gaming communities?", answer: "No. Communities remain on Telegram or WhatsApp and are managed by their own administrators." },
    ],
    relatedSlugs: ["technology-ai", "entertainment", "social-community", "sports-fitness"],
  },
  technology: {
    intro: "Discover public technology communities about software, coding, AI, gadgets and digital skills. Review each description to find a focused discussion group or an updates channel.",
    intent: "technology Telegram groups, AI communities India, coding WhatsApp groups, web development groups",
    safety: "Do not run untrusted code or share access keys and passwords. Treat investment, job and technical-support claims as unverified unless confirmed through an official source.",
    faqs: [
      { question: "What technology topics are covered?", answer: "Communities may focus on programming, AI, web development, devices or other technology topics. Their descriptions provide the best guide to current coverage." },
      { question: "Can I safely ask for coding or account help?", answer: "Use care when sharing code, logs or screenshots; remove private tokens and personal information. Official support should be contacted through the provider's own website." },
      { question: "Are community recommendations endorsements?", answer: "No. GroupGrow lists communities for discovery and does not certify their advice, products or administrators." },
    ],
    relatedSlugs: ["science-research", "education-study", "business-startups", "jobs-careers"],
  },
  business: {
    intro: "Explore public business and startup communities for founder conversations, entrepreneurship, professional ideas and industry updates. Read descriptions carefully to distinguish discussion groups from announcement channels.",
    intent: "business Telegram groups, startup communities India, entrepreneur WhatsApp groups",
    safety: "Listings are not financial or business endorsements. Be cautious of guaranteed returns, advance fees, recruitment charges and requests for confidential company information.",
    faqs: [
      { question: "What kinds of business communities are listed?", answer: "Listings can cover startups, entrepreneurship, professional networking and business news. Check each description for its specific purpose." },
      { question: "Are investment or business opportunities vetted?", answer: "No. Independently verify offers and organizations before sharing money, documents or business details." },
      { question: "How do I compare business groups and channels?", answer: "Groups support member discussion while channels mainly publish updates. The listing identifies its type and links to a detail page." },
    ],
    relatedSlugs: ["jobs-careers", "technology-ai", "shopping-deals", "education-study"],
  },
  jobs: {
    intro: "Browse public job and career communities that share openings, career advice and professional updates. Check the stated location, role and language before applying.",
    intent: "jobs Telegram groups, career WhatsApp communities, India job alerts and professional groups",
    safety: "Legitimate employers should not require a fee to apply or ask for banking passwords and one-time codes. Verify vacancies on the employer's official careers page.",
    faqs: [
      { question: "Are job listings guaranteed to be genuine?", answer: "No. GroupGrow does not verify each vacancy posted by community members. Confirm openings directly with the employer before sharing documents." },
      { question: "Should I pay to apply for a job shared in a group?", answer: "Treat application or interview fees as a warning sign. Verify the employer independently and do not send money or sensitive identity details to unknown contacts." },
      { question: "How can I find relevant career groups?", answer: "Review each listing's description, language and platform, then open its detail page for more context before joining." },
    ],
    relatedSlugs: ["education-study", "business-startups", "technology-ai", "social-community"],
  },
  sports: {
    intro: "Find public sports and fitness communities for match discussion, training, teams and active-lifestyle topics. Community focus and language are described on each listing.",
    intent: "sports Telegram groups India, fitness WhatsApp communities, sports fan groups",
    safety: "Treat betting tips, medical claims and guaranteed performance products as unverified. For health concerns or injuries, seek advice from a qualified professional.",
    faqs: [
      { question: "Can I find sports fan communities?", answer: "Public listings may include teams, leagues, matches and sports discussion. Review each community description to understand its focus." },
      { question: "Are fitness or health recommendations medically reviewed?", answer: "No. Community discussions are not a substitute for advice from qualified healthcare or fitness professionals." },
      { question: "Does GroupGrow offer sports predictions?", answer: "No. GroupGrow is a directory and does not provide or endorse betting, prediction or investment advice." },
    ],
    relatedSlugs: ["health-fitness", "gaming-esports", "entertainment", "social-community"],
  },
  music: {
    intro: "Explore public music communities for artist updates, genre conversations, listening recommendations and music-making discussion. Check the description to find communities that match your tastes.",
    intent: "music Telegram groups, music communities India, artist and audio discussion groups",
    safety: "Use official artist and label sources for releases. Avoid communities distributing copyrighted recordings without permission or requesting suspicious downloads.",
    faqs: [
      { question: "What music topics can communities cover?", answer: "Listings may cover genres, artists, music production and listening discussions. Read the description for the community's actual scope." },
      { question: "Are music files shared in groups licensed?", answer: "GroupGrow cannot verify files shared by members. Respect copyright and use authorized music services." },
      { question: "Can I join from either Telegram or WhatsApp?", answer: "Use the platform label on each listing and its detail page to continue to the original community." },
    ],
    relatedSlugs: ["entertainment", "movies-tv", "social-community", "photography-design"],
  },
  "anime-manga": {
    intro: "Browse public anime and manga communities for fan discussions, recommendations, news and shared interests. Check descriptions for language, series focus and community rules.",
    intent: "anime Telegram groups India, manga communities, anime discussion groups",
    safety: "Be mindful of spoilers and community age rules. Use official sources for licensed episodes and chapters, and avoid suspicious download links.",
    faqs: [
      { question: "Can I find communities for a particular anime?", answer: "Some listings focus on individual series, genres or broader fandom. Search names and read descriptions to find a good match." },
      { question: "Are shared episodes or manga scans official?", answer: "GroupGrow does not review files shared by members. Use licensed sources and respect copyright." },
      { question: "How do I avoid spoilers?", answer: "Read the community rules and pinned notices before participating; spoiler policies differ between groups." },
    ],
    relatedSlugs: ["entertainment", "movies-tv", "gaming-esports", "social-community"],
  },
  movies: {
    intro: "Discover public movie and television communities for film discussion, show recommendations, entertainment news and fan conversation. Review each listing before joining.",
    intent: "movie discussion Telegram groups, movies and TV communities India, film fan groups",
    safety: "Choose discussion communities that respect copyright. Be cautious of unofficial streaming or download links and never install unknown files.",
    faqs: [
      { question: "Do these communities provide official streaming?", answer: "GroupGrow does not host or verify streaming content. Use licensed services and check community descriptions for their discussion focus." },
      { question: "Can I find film or series discussion groups?", answer: "Listings may include fan and discussion communities. Check the name and description for the genres or titles they cover." },
      { question: "Are listed movie communities endorsed by studios?", answer: "No. Listings are independent communities and are not endorsements by GroupGrow or film studios." },
    ],
    relatedSlugs: ["entertainment", "anime-manga", "music-audio", "memes-comedy"],
  },
  news: {
    intro: "Browse public news and media communities sharing updates, reporting and discussion. Compare sources and descriptions, especially for fast-moving or sensitive topics.",
    intent: "news Telegram groups India, media WhatsApp communities, current affairs discussion",
    safety: "Cross-check consequential claims against trusted primary sources. Do not treat community posts as verified reporting or forward unconfirmed information as fact.",
    faqs: [
      { question: "Are news posts in communities fact-checked by GroupGrow?", answer: "No. GroupGrow lists communities but does not fact-check their posts. Verify important claims with multiple reliable sources." },
      { question: "Can I find current-affairs discussion groups?", answer: "Some listings may focus on news and current affairs. Read each description and compare the sources it identifies." },
      { question: "How can I report a harmful listing?", answer: "Use the report option on a community detail page to alert GroupGrow to a broken link or concerning listing." },
    ],
    relatedSlugs: ["social-community", "education-study", "business-startups", "entertainment"],
  },
  memes: {
    intro: "Find public meme and comedy communities for humor, light conversation and internet culture. Review listing details and community rules to find spaces that suit you.",
    intent: "memes Telegram groups, comedy WhatsApp groups, humor communities India",
    safety: "Respect community rules and other members. Avoid sharing private images, targeted harassment or content that violates platform policies.",
    faqs: [
      { question: "What is shared in meme communities?", answer: "Communities may share humor, memes and comedy discussion. The listing description explains the intended topic and audience." },
      { question: "Are all communities moderated the same way?", answer: "No. Each community has its own administrators and rules; review them before participating." },
      { question: "Can I report inappropriate community listings?", answer: "Yes. Use the report option available from the detail page to flag a listing for review." },
    ],
    relatedSlugs: ["entertainment", "anime-manga", "movies-tv", "social-community"],
  },
  health: {
    intro: "Explore public health and fitness communities for general wellness discussion, exercise interests and healthy-lifestyle topics. Check community descriptions and use trusted sources for medical information.",
    intent: "health Telegram groups India, fitness WhatsApp communities, wellness discussion",
    safety: "Community content is not medical advice. Do not change treatment based on posts; consult a qualified healthcare professional and protect sensitive health information.",
    faqs: [
      { question: "Can a community diagnose a health condition?", answer: "No. Online group discussions cannot replace an assessment by a qualified healthcare professional." },
      { question: "Are health products promoted in groups vetted?", answer: "No. Verify products and claims with reliable sources and a clinician where appropriate; beware of miracle cures." },
      { question: "Should I share personal medical records in a group?", answer: "Avoid posting private health or identity information in public or unfamiliar communities." },
    ],
    relatedSlugs: ["sports-fitness", "science-research", "social-community", "education-study"],
  },
  travel: {
    intro: "Browse public travel and tourism communities for destination discussion, trip ideas, local tips and traveler connections. Check dates, location and source links before relying on advice.",
    intent: "travel Telegram groups India, tourism WhatsApp communities, travel discussion groups",
    safety: "Confirm visa, safety and booking information through official providers. Avoid sending deposits or passport details to unverified people in a group.",
    faqs: [
      { question: "Can I find destination-specific travel groups?", answer: "Some listings focus on places, travel styles or local communities. Read the description to see whether it fits your plans." },
      { question: "Are travel offers in groups verified?", answer: "No. Independently verify providers, prices and booking terms before sharing money or personal documents." },
      { question: "Can community travel advice replace official guidance?", answer: "No. Confirm entry, health and safety requirements with relevant official authorities." },
    ],
    relatedSlugs: ["photography-design", "food-cooking", "social-community", "news-media"],
  },
  food: {
    intro: "Discover public food and cooking communities for recipes, cuisine discussion, cooking ideas and food culture. Use descriptions to find topics and languages that interest you.",
    intent: "food Telegram groups India, cooking WhatsApp communities, recipe groups",
    safety: "Check ingredients and allergen information carefully. Community recipes are not dietary or medical advice, and food safety practices vary.",
    faqs: [
      { question: "Can I find regional cuisine communities?", answer: "Listings may cover regional cooking, recipes or broader food topics. Check names and descriptions for their focus." },
      { question: "Are recipes suitable for allergies or medical diets?", answer: "Not necessarily. Verify ingredients and consult a qualified professional for allergy or medical dietary needs." },
      { question: "Can I share a food community?", answer: "Use the submission page to suggest a community. Submissions are validated and reviewed under GroupGrow's listing rules." },
    ],
    relatedSlugs: ["travel-tourism", "social-community", "health-fitness", "photography-design"],
  },
  photography: {
    intro: "Explore public photography and design communities for visual inspiration, creative practice, feedback and craft discussion. Review each listing for its medium and participation guidelines.",
    intent: "photography Telegram groups, design WhatsApp communities, creative communities India",
    safety: "Respect image ownership and privacy. Get permission before reposting someone's work or sharing identifiable photographs.",
    faqs: [
      { question: "What creative topics are covered?", answer: "Listings may focus on photography, graphic design, visual art or related creative work. Check the description for details." },
      { question: "Can I repost images found in a community?", answer: "Only with the creator's permission or a valid license. Public visibility does not mean an image is free to reuse." },
      { question: "How do I choose a feedback community?", answer: "Read its rules and description to understand the feedback style, skill level and language used by members." },
    ],
    relatedSlugs: ["music-audio", "technology-ai", "entertainment", "travel-tourism"],
  },
  science: {
    intro: "Find public science and research communities for subject discussion, learning resources and updates across scientific fields. Check sources and distinguish peer-reviewed findings from informal discussion.",
    intent: "science Telegram groups, research communities India, scientific discussion groups",
    safety: "Check primary papers and reputable institutions before relying on scientific claims. Group discussions are not a substitute for expert review.",
    faqs: [
      { question: "Are research claims in groups peer reviewed?", answer: "Not necessarily. Confirm findings through papers, journals or trusted institutions and consider the limits of each study." },
      { question: "Can I find a community for a specific science subject?", answer: "Some listings may focus on fields or research interests. Search names and descriptions for a relevant match." },
      { question: "Does GroupGrow validate scientific advice?", answer: "No. GroupGrow provides a directory and does not verify individual community posts or claims." },
    ],
    relatedSlugs: ["education-study", "technology-ai", "health-fitness", "language-learning"],
  },
  social: {
    intro: "Browse public social and community groups for shared interests, conversation and local connections. Read the description and rules to understand who the community is for.",
    intent: "social Telegram groups India, community WhatsApp groups, interest-based communities",
    safety: "Protect your privacy when meeting people online. Do not share one-time codes, financial information, identity documents or your live location with strangers.",
    faqs: [
      { question: "Are community members identity-verified?", answer: "GroupGrow does not verify every member. Listings marked verified refer to the community listing status, not every participant." },
      { question: "How can I protect my privacy in a group?", answer: "Review platform privacy settings, avoid sharing sensitive information and leave or report interactions that make you uncomfortable." },
      { question: "Who moderates each community?", answer: "Communities are operated by their own admins. GroupGrow does not control messages or member behavior." },
    ],
    relatedSlugs: ["entertainment", "sports-fitness", "language-learning", "memes-comedy"],
  },
  shopping: {
    intro: "Explore public shopping and deals communities that share product updates, offers and shopping discussion. Confirm prices, sellers and offer terms directly before purchasing.",
    intent: "shopping Telegram groups India, deals WhatsApp communities, discount and offer groups",
    safety: "Beware of counterfeit offers, advance-payment requests and links asking for card details outside trusted checkout pages. Verify sellers and return policies independently.",
    faqs: [
      { question: "Are deals or products verified by GroupGrow?", answer: "No. GroupGrow does not verify sellers, prices, stock or discount claims. Confirm all details with the retailer." },
      { question: "How can I avoid shopping scams?", answer: "Use trusted checkout pages, check seller identity and return terms, and never share one-time banking codes in a group." },
      { question: "Can I find category-specific deal groups?", answer: "Search listing names and descriptions for product interests and read each detail page before joining." },
    ],
    relatedSlugs: ["business-startups", "technology-ai", "social-community", "news-media"],
  },
  language: {
    intro: "Find public language-learning communities for practice, vocabulary, conversation and learning resources. Check the languages and proficiency levels described in each listing.",
    intent: "language learning Telegram groups, English practice WhatsApp groups, language exchange communities",
    safety: "Use care when moving conversations off-platform or sharing contact details. Verify paid lessons and tutors before sending money.",
    faqs: [
      { question: "Can I find conversation-practice communities?", answer: "Some listings may focus on language exchange or practice. Read the description for language pair, level and format." },
      { question: "Are tutors or courses verified?", answer: "GroupGrow does not verify tutors, course quality or fees. Check credentials and terms independently." },
      { question: "How do I choose a language group?", answer: "Compare the listed languages, description and platform, and review community expectations before participating." },
    ],
    relatedSlugs: ["education-study", "social-community", "travel-tourism", "science-research"],
  },
};

const aliases: Record<string, string> = {
  "education-learning": "education-study",
  education: "education-study",
  "gaming-esports": "gaming",
  games: "gaming",
  "technology-ai": "technology",
  "technology-programming": "technology",
  "business-startups": "business",
  "business-finance": "business",
  "jobs-careers": "jobs",
  "sports-fitness": "sports",
  "music-audio": "music",
  "movies-tv": "movies",
  "movies-tv-shows": "movies",
  "news-media": "news",
  "news-politics": "news",
  "memes-comedy": "memes",
  "memes-fun": "memes",
  "health-fitness": "health",
  "health-wellness": "health",
  "travel-tourism": "travel",
  "food-cooking": "food",
  "food-recipes": "food",
  "photography-design": "photography",
  photography: "photography",
  "science-research": "science",
  "social-community": "social",
  "shopping-deals": "shopping",
  "language-learning": "language",
};

export function getCategorySeoContent(
  slug: string,
  name: string,
  description?: string | null,
): CategorySeoContent {
  const key = aliases[slug] ?? slug;
  const curated = seoBySlug[key];
  if (curated) {
    return {
      ...curated,
      intro: description?.trim() || curated.intro,
    };
  }

  const label = name.trim();
  return {
    intro: description?.trim() ||
      `Explore approved ${label} Telegram groups and WhatsApp communities. Compare each listing's topic, language and platform, then review its community page before joining.`,
    intent: `${label} Telegram groups, ${label} WhatsApp communities`,
    safety: `Review each ${label} community's public description and platform rules before joining. Do not share passwords, one-time codes, payment details or sensitive personal information.`,
    faqs: [
      { question: `What ${label} communities can I find?`, answer: `This category contains active, approved listings assigned to ${label}. Read each description to see its specific topic and audience.` },
      { question: `How do I choose a ${label} community?`, answer: `Compare the platform, language and listing description. Open a community detail page to review its information before joining.` },
      { question: `Are ${label} communities operated by GroupGrow?`, answer: "No. Each community is operated by its own administrators. GroupGrow provides discovery listings and does not control member content." },
    ],
    relatedSlugs: [],
  };
}

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
