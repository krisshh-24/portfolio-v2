// SmartCut (krisshh-24/image-edit-saas), mapped from the source.
// Positions are in a 100 × 64 coordinate space shared by the SVG and the nodes.

export type NodeId = "browser" | "clerk" | "server" | "mongo" | "cloudinary" | "stripe";

export type ArchNode = {
  id: NodeId;
  label: string;
  role: string;
  x: number;
  y: number;
  responsibilities: string[];
  files: string[];
};

export type ArchEdge = {
  id: string;
  from: NodeId;
  to: NodeId;
  label: string;
  /** Curve offset so opposite-direction edges between the same pair don't overlap. */
  bend?: number;
};

export type Flow = {
  id: "signup" | "transform" | "credits";
  name: string;
  /** Tab label; kept short to fit phone widths. */
  short: string;
  /** `reverse` marks a step where data travels against the edge direction. */
  steps: { edge: string; text: string; reverse?: boolean }[];
};

export const archNodes: ArchNode[] = [
  {
    id: "browser",
    label: "Browser",
    role: "Next.js client",
    x: 13,
    y: 32,
    responsibilities: [
      "Transformation form validated with React Hook Form and Zod.",
      "Uploads straight to Cloudinary through the upload widget; the image never passes through the server.",
      "Renders the transformed result from a Cloudinary URL built with getCldImageUrl.",
    ],
    files: [
      "components/shared/TransformationForm.tsx",
      "components/shared/MediaUploader.tsx",
      "components/shared/Checkout.tsx",
    ],
  },
  {
    id: "clerk",
    label: "Clerk",
    role: "Auth",
    x: 38,
    y: 9,
    responsibilities: [
      "Sign-in and sign-up UI and sessions.",
      "Middleware protects app routes.",
      "Sends user.created, user.updated and user.deleted webhooks signed with Svix.",
    ],
    files: ["middleware.ts", "app/(auth)/sign-in/[[...sign-in]]/page.tsx"],
  },
  {
    id: "server",
    label: "Next.js server",
    role: "Server actions + webhooks",
    x: 60,
    y: 32,
    responsibilities: [
      "Server actions for images, users, credits and checkout.",
      "Verifies the Clerk webhook, creates the user and writes its MongoDB id back to Clerk metadata.",
      "Turns Stripe's checkout.session.completed into a transaction and a credit top-up.",
      "Revalidates affected paths after writes.",
    ],
    files: [
      "lib/actions/image.actions.ts",
      "lib/actions/user.actions.ts",
      "lib/actions/transaction.action.ts",
      "app/api/webhooks/clerk/route.ts",
      "app/api/webhooks/stripe/route.ts",
    ],
  },
  {
    id: "mongo",
    label: "MongoDB",
    role: "Mongoose",
    x: 87,
    y: 55,
    responsibilities: [
      "User: clerkId, planId and creditBalance.",
      "Image: Cloudinary publicId, transformation type, config and author.",
      "Transaction: Stripe session id (unique), amount, plan and credits.",
    ],
    files: [
      "lib/database/models/user.model.ts",
      "lib/database/models/image.model.ts",
      "lib/database/models/transaction.model.ts",
    ],
  },
  {
    id: "cloudinary",
    label: "Cloudinary",
    role: "Storage + AI transforms",
    x: 38,
    y: 55,
    responsibilities: [
      "Stores uploads under an unsigned upload preset.",
      "Applies restore, generative fill, object remove, recolor and background remove through URL parameters.",
      "Search API backs the gallery query on the home page.",
    ],
    files: ["constants/index.ts (transformation configs)"],
  },
  {
    id: "stripe",
    label: "Stripe",
    role: "Checkout",
    x: 87,
    y: 9,
    responsibilities: [
      "Hosted Checkout for one-time credit pack purchases.",
      "Sends checkout.session.completed with plan, credits and buyer id in metadata.",
    ],
    files: ["lib/actions/transaction.action.ts", "app/api/webhooks/stripe/route.ts"],
  },
];

export const archEdges: ArchEdge[] = [
  { id: "browser-clerk", from: "browser", to: "clerk", label: "Sign in / sign up" },
  { id: "clerk-server", from: "clerk", to: "server", label: "user.* webhook, Svix-verified" },
  { id: "browser-cloudinary", from: "browser", to: "cloudinary", label: "Direct upload, transformed image URLs" },
  { id: "browser-server", from: "browser", to: "server", label: "Server actions" },
  { id: "server-mongo", from: "server", to: "mongo", label: "Mongoose reads and writes" },
  { id: "server-cloudinary", from: "server", to: "cloudinary", label: "Search API for the gallery" },
  { id: "server-stripe", from: "server", to: "stripe", label: "Create Checkout session", bend: -5 },
  { id: "stripe-server", from: "stripe", to: "server", label: "checkout.session.completed", bend: -5 },
];

export const flows: Flow[] = [
  {
    id: "signup",
    name: "Sign up",
    short: "Sign up",
    steps: [
      { edge: "browser-clerk", text: "The user signs up through Clerk's UI." },
      { edge: "clerk-server", text: "Clerk posts user.created; the route verifies the Svix signature." },
      { edge: "server-mongo", text: "createUser stores the user with a default credit balance, and its MongoDB id is written back to Clerk's publicMetadata." },
    ],
  },
  {
    id: "transform",
    name: "Transform an image",
    short: "Transform",
    steps: [
      { edge: "browser-cloudinary", text: "The upload widget sends the image straight to Cloudinary and returns its publicId." },
      { edge: "browser-server", text: "Apply transformation calls updateCredits(userId, -1)." },
      { edge: "server-mongo", text: "MongoDB decrements creditBalance with $inc." },
      { edge: "browser-cloudinary", reverse: true, text: "The result renders from a Cloudinary URL that carries the transformation config." },
      { edge: "browser-server", text: "Saving calls addImage, which stores the Image document and revalidates the page." },
    ],
  },
  {
    id: "credits",
    name: "Buy credits",
    short: "Buy credits",
    steps: [
      { edge: "browser-server", text: "Checkout calls the checkoutCredits server action with the plan, credits and buyer." },
      { edge: "server-stripe", text: "It creates a one-time Checkout session with that data in metadata and redirects to Stripe." },
      { edge: "stripe-server", text: "After payment, Stripe posts checkout.session.completed to the webhook route." },
      { edge: "server-mongo", text: "createTransaction saves the transaction and updateCredits adds the purchased credits." },
    ],
  },
];
