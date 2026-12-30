/**
 * Media kit — single source of truth for social numbers.
 *
 * HOW TO UPDATE (monthly, or after a breakout post):
 * 1. Check the live numbers on Instagram/TikTok.
 * 2. Edit the values below and bump `asOf`.
 * 3. Rebuild/redeploy. The "as of" note on the page updates automatically.
 *
 * Keep labels conservative ("tracked views", not lifetime totals) and never
 * add demographics or engagement rates that did not come from platform
 * analytics.
 */
export const mediaKit = {
  asOf: "December 2026",
  note: "Metrics as displayed on Instagram and TikTok, December 2026.",
  snapshot: [
    { value: "1,501", label: "Combined followers" },
    { value: "41K+", label: "Tracked views" },
    { value: "4,161", label: "TikTok likes" },
    { value: "~1.2K", label: "Avg views per reel" },
  ],
  platforms: [
    {
      name: "Instagram",
      handle: "@kristionbivens",
      displayName: "JesusOnlyWay",
      bio: "Disciple of Christ ✞ / In this world, but not of it. / Acts 20:24",
      url: "https://www.instagram.com/kristionbivens/reels/",
      stats: [
        { value: "1,394", label: "Followers" },
        { value: "18", label: "Reels" },
        { value: "21,723", label: "Reel views" },
      ],
      trackedViews: 21723,
      blurb:
        "Consistent Bible-teaching reach, with reels averaging ~1.2K views, close to the follower count.",
    },
    {
      name: "TikTok",
      handle: "@theekristionbivens",
      displayName: "Kristion Bivens",
      bio: "Glorify God ✞ / KSU / 20",
      url: "https://www.tiktok.com/@theekristionbivens",
      stats: [
        { value: "107", label: "Followers" },
        { value: "4,161", label: "Likes" },
        { value: "19,642", label: "Top-6 video views" },
      ],
      trackedViews: 19642,
      blurb:
        "Breakout campus-ministry reach, with top videos traveling far beyond the follower count.",
    },
  ],
  topContent: [
    {
      views: "7,991",
      title: "Leave the Video If… ROAR Edition: Funny Church Moments at KSU",
      platform: "TikTok",
      engagement: "504 likes · 18 saves · 7 shares",
      tag: "Campus ministry",
      url: "https://www.tiktok.com/@theekristionbivens/video/7621651383485238541",
      thumbnail: "/thumbs/tiktok-roar-leave.webp",
    },
    {
      views: "5,911",
      title: "ROAR Next Tuesday 6PM: Pastor Frankie bringing a powerful message 🦁",
      platform: "TikTok",
      engagement: "348 likes · 22 saves",
      tag: "Campus ministry",
      url: "https://www.tiktok.com/@theekristionbivens/video/7629821928819248398",
      thumbnail: "/thumbs/tiktok-roar-next.webp",
    },
    {
      views: "2,032",
      title: "For those who struggle with… (2 Timothy 4:2-4)",
      platform: "Instagram",
      engagement: "11 reposts",
      tag: "Bible teaching",
      url: "https://www.instagram.com/kristionbivens/reel/DX9hCXBgdHm/",
      thumbnail: "/thumbs/ig-struggle.webp",
    },
    {
      views: "1,810",
      title: "#jesus #gospel",
      platform: "Instagram",
      engagement: "24 comments · most-discussed",
      tag: "Gospel encouragement",
      url: "https://www.instagram.com/kristionbivens/reel/DU6u475gJvm/",
      thumbnail: "/thumbs/ig-jesus-gospel.webp",
    },
    {
      views: "1,648",
      title: "I struggle with doubt, but God is patient…",
      platform: "TikTok",
      engagement: "223 likes · 40 saves · most-saved",
      tag: "Devotional encouragement",
      url: "https://www.tiktok.com/@theekristionbivens/video/7615410576105213198",
      thumbnail: "/thumbs/tiktok-doubt.webp",
    },
    {
      views: "1,481",
      title: "Faith Changes Habits",
      platform: "Instagram",
      engagement: "14 reposts · most-shared",
      tag: "Bible teaching",
      url: "https://www.instagram.com/kristionbivens/reel/Df-AUGcNyRw/",
      thumbnail: "/thumbs/ig-faith-habits.webp",
    },
  ],
  pillars: [
    {
      title: "Campus ministry",
      body: "ROAR at KSU, home of the two breakout videos and a growing campus audience.",
    },
    {
      title: "Bible teaching",
      body: "Scripture-first reels, consistently averaging ~1.2K views on Instagram.",
    },
    {
      title: "Encouragement for strugglers",
      body: "Doubt, fear, and patience. These are his most-saved and most-discussed posts.",
    },
  ],
} as const;
