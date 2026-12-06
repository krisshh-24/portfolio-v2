// Long-form detail for /projects/[slug]. Checked against each repository's
// source; file paths are relative to that repository.

export type Note = { title: string; body: string; file?: string };

export type CaseStudy = {
  slug: string;
  type: string;
  overview: string[];
  /** Which interactive explainer the page shows. */
  demo: "liveflow" | "smartcut" | "steps";
  /** Request flow, for projects explained with a step list. */
  steps?: { actor: string; text: string }[];
  notes: Note[];
  improvements: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "smartcut",
    type: "AI image editing SaaS",
    overview: [
      "SmartCut is an image editor with five AI transformations backed by Cloudinary: restore, generative fill, object remove, object recolor and background remove. Users sign in with Clerk, spend one credit per transformation and buy more through Stripe Checkout.",
      "Images live in Cloudinary and are described in MongoDB, so galleries, search and per-user collections come from the database while the pixels never pass through the app server.",
    ],
    demo: "smartcut",
    notes: [
      {
        title: "Transformations are URL parameters",
        body: "Each transformation is a small config object, like { remove: { prompt, removeShadow: true, multiple: true } }. getCldImageUrl turns it into a delivery URL and Cloudinary does the work at the edge, so the server never processes pixels.",
        file: "constants/index.ts",
      },
      {
        title: "Webhooks keep three systems in sync",
        body: "Clerk's user.created, user.updated and user.deleted events are verified with Svix and mirrored into MongoDB. The new MongoDB id is also written back into the Clerk user's publicMetadata.",
        file: "app/api/webhooks/clerk/route.ts",
      },
      {
        title: "Credits as a single counter",
        body: "creditBalance lives on the User document. Applying a transformation calls updateCredits with −1, which MongoDB applies with $inc, and Stripe's webhook adds the purchased amount the same way. The form shows a top-up modal once the balance is below one credit.",
        file: "lib/actions/user.actions.ts",
      },
      {
        title: "Debounced prompts",
        body: "Object-remove and recolor prompts update the pending transformation after a one-second debounce, so typing doesn't rebuild the preview on every keystroke.",
        file: "components/shared/TransformationForm.tsx",
      },
      {
        title: "Search across two stores",
        body: "Gallery search runs a Cloudinary search expression scoped to the app's folder, then loads only the MongoDB images whose publicId matched.",
        file: "lib/actions/image.actions.ts",
      },
    ],
    improvements: [
      "Move credit debits fully server-side. Today the browser passes the user id and the credit amount to the server action, which trusts both; the server should derive the user from the session and own the price.",
      "Return a 400 when Stripe's signature check fails. The handler currently answers 200 with an error body, which hides failed deliveries in Stripe's dashboard.",
      "Debit credits in the same step that records the transformation, so a failed save can't leave a user charged for nothing.",
    ],
  },
  {
    slug: "liveflow",
    type: "Real-time streaming app",
    overview: [
      "LiveFlow streams a browser's camera and microphone to YouTube Live without WebRTC or desktop broadcasting software. The browser captures and chunks the media; a Node server turns the chunks into an RTMP stream with FFmpeg.",
      "It grew out of StreamingApp, a single-file prototype with a fixed ingest URL. LiveFlow added a React frontend, a per-session stream key sent over the socket, start and stop controls, and Docker images for both halves.",
    ],
    demo: "liveflow",
    notes: [
      {
        title: "Capture in 100 ms slices",
        body: "MediaRecorder records WebM (VP8 video, Opus audio) at 250 kbps video and 128 kbps audio, emitting a chunk every 100 ms. Each chunk goes straight onto the socket as a binarystream event.",
        file: "frontend/stream-frontend/src/App.jsx",
      },
      {
        title: "FFmpeg reads from stdin",
        body: "The server spawns FFmpeg with -i - and writes each incoming chunk to its stdin. There are no temporary files or segment uploads: the socket stream is the encoder's input.",
        file: "backend/index.js",
      },
      {
        title: "Tuned for delay, not size",
        body: "libx264 runs with the ultrafast preset and zerolatency tune, at 25 fps with a keyframe at least every two seconds and no scene-cut keyframes. Audio is re-encoded to AAC, and the result is wrapped in FLV for RTMP.",
        file: "backend/index.js",
      },
      {
        title: "Clean shutdown",
        body: "Stopping ends FFmpeg's stdin first and then sends SIGINT, so FFmpeg can flush and close the RTMP session instead of being killed mid-write.",
        file: "backend/index.js",
      },
      {
        title: "Containerised",
        body: "The backend image installs FFmpeg on Node 18. The frontend is built with Vite and served with serve. Docker Compose wires them up on ports 5001 and 5173.",
        file: "docker-compose.yml",
      },
    ],
    improvements: [
      "Keep one FFmpeg process per socket. The process lives in a single module-level variable, so a second broadcaster would take over the first stream.",
      "End FFmpeg when a socket disconnects. Closing the tab without pressing stop leaves the encoder running.",
      "Respect back-pressure: chunks are written without checking stdin.write's return value, so a slow uplink grows the buffer without bound.",
      "Move the socket URL and CORS origin out of the code and into environment config, and put authentication in front of the stream controls.",
    ],
  },
  {
    slug: "whispr",
    type: "Anonymous messaging app",
    overview: [
      "Whispr gives every user a public page where anyone can leave an anonymous message. Owners read and delete messages from a dashboard and can stop accepting new ones at any time.",
      "Visitors who don't know what to write can ask for suggestions, which GPT-4o generates on the edge runtime as three questions in a single string.",
    ],
    demo: "steps",
    steps: [
      { actor: "Sign up", text: "The account is created with a bcrypt-hashed password, and a verification email is rendered with React Email and sent through Resend." },
      { actor: "Verify", text: "The code and its one-hour expiry are checked before the account is marked verified. Unverified accounts can't sign in." },
      { actor: "Sign in", text: "NextAuth credentials accept a username or an email. The session is a JWT carrying the user id and username." },
      { actor: "Receive", text: "Anyone can post to /u/username. The route refuses with 403 when the owner has switched messages off." },
      { actor: "Suggest", text: "The edge route asks GPT-4o for three questions separated by ||, and the page splits them into clickable suggestions." },
    ],
    notes: [
      {
        title: "Username availability while typing",
        body: "The sign-up form checks availability against a dedicated route that validates the username with the same Zod rule as the form before querying.",
        file: "src/app/api/check-username-unique/route.ts",
      },
      {
        title: "Middleware routing",
        body: "Signed-in users who land on the home, sign-in or sign-up page are redirected to their dashboard using the JWT, without a database call.",
        file: "src/middleware.ts",
      },
      {
        title: "Edge runtime for AI",
        body: "The suggestion route runs on the edge runtime with a 30-second limit and streams the model's output with the AI SDK.",
        file: "src/app/api/suggest-messages/route.ts",
      },
    ],
    improvements: [
      "Match the response format to the client: the route returns the AI SDK's data-stream protocol while the page reads the raw text, so a plain text stream would parse more reliably.",
      "Validate request bodies on the server with the Zod schemas the forms already use.",
      "Rate-limit the public message and suggestion routes, which anyone can call.",
    ],
  },
  {
    slug: "git-critic",
    type: "AI side project",
    overview: [
      "Git Critic compares your GitHub profile with a well-known developer's and has Gemini write a roast of the difference. Pick Linus Torvalds, Richard Stallman or any username.",
    ],
    demo: "steps",
    steps: [
      { actor: "Choose", text: "Enter your username and pick who to be compared with, or type a custom one." },
      { actor: "Fetch", text: "The API route loads both profiles and up to 100 repositories each from the GitHub REST API." },
      { actor: "Trim", text: "Repositories are reduced to name, description, stars and language before reaching the model." },
      { actor: "Roast", text: "Gemini 1.5 Flash gets both profiles in one prompt and returns the roast as text." },
    ],
    notes: [
      {
        title: "Small prompt, focused output",
        body: "Only the fields that matter for a comparison are sent to the model, which keeps the prompt short and the roast about the profiles.",
        file: "lib/github.js",
      },
      {
        title: "One route, two services",
        body: "A single POST route fetches from GitHub and calls Gemini on the server, so the API key never reaches the browser.",
        file: "app/api/roast/route.js",
      },
    ],
    improvements: [
      "Authenticate GitHub requests: unauthenticated calls share a 60-requests-per-hour limit, and each roast makes four.",
      "Cache profiles for a short time so repeat comparisons don't refetch.",
    ],
  },
];
