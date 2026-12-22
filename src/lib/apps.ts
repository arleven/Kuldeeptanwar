export type Expertise = { title: string; detail: string; icon: string };

export type AppItem = {
  id: "artist" | "repost" | "jambl" | "mystory";
  name: string;
  accent: string;
  category: string;
  tagline: string;
  desc: string;
  rating: number;
  ratingsLabel: string;
  url: string;
  c1: string;
  c2: string;
  /** 9:16 screenshots (older iPhone shape) vs 9:19.5 (modern) */
  classic: boolean;
  expertise: Expertise[];
  shotCaptions: string[];
};

export const APPS: AppItem[] = [
  {
    id: "artist",
    name: "Artist",
    accent: ".ai",
    category: "Graphics & Design · Generative AI",
    tagline: "Turn words into art in seconds.",
    desc: "An AI art generator: type a prompt, pick a style and get stunning artwork, portraits and avatars.",
    rating: 4.6,
    ratingsLabel: "14K ratings",
    url: "https://apps.apple.com/us/app/artist-ai-ai-art-generator/id6443737787",
    c1: "#d946ef",
    c2: "#f97316",
    classic: true,
    shotCaptions: ["Prompt to art", "Any style", "AI portraits", "Avatar packs"],
    expertise: [
      { icon: "🧠", title: "Generative AI pipeline", detail: "Text-to-image models served fast enough to feel instant on a phone." },
      { icon: "🎨", title: "Prompt & style engine", detail: "Dozens of curated styles, from Anime to Van Gogh, tuned for great results." },
      { icon: "🧑‍🎤", title: "AI avatars", detail: "Personalized portrait packs generated from a user's own photos." },
      { icon: "💳", title: "Subscription monetization", detail: "Paywalls, packs and StoreKit subscriptions that turn creativity into revenue." },
    ],
  },
  {
    id: "repost",
    name: "Repost",
    accent: "+",
    category: "Social Networking · Creator tools",
    tagline: "The creator toolkit for Instagram.",
    desc: "AI captions, hashtags, scheduling and a smart media library for creators and businesses. It's the most-rated app in this portfolio.",
    rating: 4.8,
    ratingsLabel: "164K ratings",
    url: "https://apps.apple.com/us/app/repost-for-instagram/id1477820240",
    c1: "#6366f1",
    c2: "#22d3ee",
    classic: false,
    shotCaptions: ["Loved by creators", "Post photos & videos", "Schedule posts", "Smart tools"],
    expertise: [
      { icon: "📈", title: "Scale: 164K+ ratings", detail: "A consumer app that has kept a 4.8★ rating across a very large user base." },
      { icon: "✍️", title: "LLM-powered captions", detail: "AI caption and hashtag generation built into a creator's daily workflow." },
      { icon: "⏰", title: "Scheduling & reminders", detail: "Reliable background scheduling and notifications so posts go out on time." },
      { icon: "🪄", title: "On-device media tools", detail: "Watermarks, background removal and reaction videos processed right on the phone." },
    ],
  },
  {
    id: "jambl",
    name: "Jambl",
    accent: ".",
    category: "Music · Real-time audio",
    tagline: "Make beats with friends & fans.",
    desc: "A beat maker where every tap and swipe stays in key. Record vocals, remix the community and export music videos.",
    rating: 4.7,
    ratingsLabel: "14K ratings",
    url: "https://apps.apple.com/us/app/jambl-dj-band-beat-maker/id1125826534",
    c1: "#a100ff",
    c2: "#2ec4b6",
    classic: true,
    shotCaptions: ["Create beats in seconds", "Choose any style", "Jam packs weekly", "Share & remix"],
    expertise: [
      { icon: "🎛️", title: "Low-latency audio engine", detail: "Real-time looping and effects where every millisecond counts." },
      { icon: "🎼", title: "Smart music theory", detail: "An engine that keeps every note in key, so anyone sounds good." },
      { icon: "🔗", title: "Live multiplayer", detail: "Jam together in sync over Ableton Link." },
      { icon: "🎬", title: "Audio-reactive video", detail: "A visualizer and auto-edited music videos rendered from your track." },
    ],
  },
  {
    id: "mystory",
    name: "My Story",
    accent: ".",
    category: "Education · K-8 classrooms",
    tagline: "Every kid becomes an author.",
    desc: "A storytelling studio where students write, draw and narrate their own books, then export them or order real printed copies.",
    rating: 4.5,
    ratingsLabel: "Trusted in classrooms",
    url: "https://apps.apple.com/us/app/my-story-school-ebook-maker/id449232368",
    c1: "#ef4444",
    c2: "#a855f7",
    classic: false,
    shotCaptions: ["Students publish real books", "Create anything", "Class community", "Record your voice"],
    expertise: [
      { icon: "✏️", title: "Apple Pencil drawing", detail: "A smooth, kid-friendly canvas with photos, stickers and GIFs." },
      { icon: "🎙️", title: "Voice narration", detail: "Page-by-page audio recording that turns a book into a story." },
      { icon: "🛡️", title: "Child-safe by design", detail: "Teacher PIN controls, a moderated library, and no ads or in-app purchases." },
      { icon: "📦", title: "Export & print-on-demand", detail: "PDF and video export, plus real hardcover books shipped home." },
    ],
  },
];

export const shot = (id: string, n: number) => `/assets/apps/${id}-${n}.jpg`;
export const icon = (id: string) => `/assets/apps/${id}-icon.jpg`;
