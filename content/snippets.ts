// Verbatim excerpts from the project repositories, pinned to the commit in
// `sha` (only common leading indentation removed). Don't edit by hand: copy
// the lines again from that commit if an excerpt needs to change.

export const snippetSources = {
  "liveflow": {
    "repo": "LiveStreamApp",
    "path": "backend/index.js",
    "lines": [
      25,
      78
    ],
    "sha": "d4f138cd952fcc16d8af72c5593349edf31d9115",
    "code": "socket.on(\"start-stream\", (streamKey) => {\n    if (!streamKey || typeof streamKey !== \"string\") {\n        console.log(\"Invalid Stream Key Received:\", streamKey);\n        return;\n    }\n\n    console.log(`Starting stream for key: ${streamKey}`);\n\n    const rtmpUrl = `rtmp://a.rtmp.youtube.com/live2/${streamKey}`;\n    console.log(`RTMP URL: ${rtmpUrl}`);\n\n    const options = [\n        \"-i\", \"-\",\n        \"-c:v\", \"libx264\",\n        \"-preset\", \"ultrafast\",\n        \"-tune\", \"zerolatency\",\n        \"-r\", \"25\",\n        \"-g\", \"50\",\n        \"-keyint_min\", \"25\",\n        \"-crf\", \"25\",\n        \"-pix_fmt\", \"yuv420p\",\n        \"-sc_threshold\", \"0\",\n        \"-profile:v\", \"main\",\n        \"-level\", \"3.1\",\n        \"-c:a\", \"aac\",\n        \"-b:a\", \"128k\",\n        \"-ar\", \"44100\",\n        \"-f\", \"flv\",\n        rtmpUrl\n    ];\n\n    ffmpegProcess = spawn(\"ffmpeg\", options);\n\n    ffmpegProcess.stdout.on(\"data\", (data) => {\n        console.log(`FFmpeg stdout: ${data}`);\n    });\n\n    ffmpegProcess.stderr.on(\"data\", (data) => {\n        console.log(`FFmpeg stderr: ${data}`);\n    });\n\n    ffmpegProcess.on(\"close\", (code) => {\n        console.log(`FFmpeg process closed with code ${code}`);\n        ffmpegProcess = null;\n    });\n});\n\nsocket.on(\"binarystream\", (stream) => {\n    if (ffmpegProcess) {\n        ffmpegProcess.stdin.write(stream, (err) => {\n            if (err) console.log(\"Stream Write Error:\", err);\n        });\n    }\n});"
  },
  "smartcut": {
    "repo": "image-edit-saas",
    "path": "app/api/webhooks/stripe/route.ts",
    "lines": [
      1,
      41
    ],
    "sha": "1ad504c2185742eeaba4c917ba773b4143ee907c",
    "code": "/* eslint-disable camelcase */\nimport { createTransaction } from \"@/lib/actions /transaction.action\";\nimport { NextResponse } from \"next/server\";\nimport stripe from \"stripe\";\n\nexport async function POST(request: Request) {\n  const body = await request.text();\n\n  const sig = request.headers.get(\"stripe-signature\") as string;\n  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;\n\n  let event;\n\n  try {\n    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);\n  } catch (err) {\n    return NextResponse.json({ message: \"Webhook error\", error: err });\n  }\n\n  // Get the ID and type\n  const eventType = event.type;\n\n  // CREATE\n  if (eventType === \"checkout.session.completed\") {\n    const { id, amount_total, metadata } = event.data.object;\n\n    const transaction = {\n      stripeId: id,\n      amount: amount_total ? amount_total / 100 : 0,\n      plan: metadata?.plan || \"\",\n      credits: Number(metadata?.credits) || 0,\n      buyerId: metadata?.buyerId || \"\",\n      createdAt: new Date(),\n    };\n\n    const newTransaction = await createTransaction(transaction);\n    \n    return NextResponse.json({ message: \"OK\", transaction: newTransaction });\n  }\n\n  return new Response(\"\", { status: 200 });"
  },
  "whispr": {
    "repo": "WhisprApp",
    "path": "src/app/api/suggest-messages/route.ts",
    "lines": [
      1,
      21
    ],
    "sha": "9bfee8dce4f2266e84c0f6d441811c81e315150a",
    "code": "import { openai } from '@ai-sdk/openai';\nimport { streamText } from 'ai';\n\nexport const maxDuration = 30;\nexport const runtime = 'edge';\n\nexport async function POST(req: Request) {\n  try {\n    const prompt = `Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social messaging platform like qooh.me, and should be suited for a diverse audience. Avoid personal or sensitive topics, focusing on universal themes that encourage friendly reactions. For example, output should be structured like this: 'What's a hobby you have recently started?||If you could have dinner with any historical figure, who would it be?||What's a simple thing that makes you happy?'.`;\n\n    const result = await streamText({\n      model: openai('gpt-4o'),\n      prompt,\n    });\n\n    return result.toDataStreamResponse();\n  } catch (err) {\n    console.error('An unexpected error occurred', err);\n    return new Response('Internal Server Error', { status: 500 });\n  }\n}"
  }
} as const;

export type SnippetId = keyof typeof snippetSources;
