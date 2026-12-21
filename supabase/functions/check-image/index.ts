const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const MAX_LENGTH = 1_500_000;
const BLOCKED = [
  "sexual",
  "sexual/minors",
  "violence/graphic",
  "self-harm",
  "self-harm/intent",
  "self-harm/instructions",
];

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return reply("ok");
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const openaiKey = Deno.env.get("OPENAI_API_KEY") ?? "";
  if (!openaiKey) return reply({ error: "not-configured" }, 503);

  const auth = request.headers.get("Authorization") ?? "";
  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { Authorization: auth, apikey: serviceKey },
  });
  if (!userResponse.ok) return reply({ error: "auth-required" }, 401);
  const user = await userResponse.json();

  let image = "";
  try {
    image = String((await request.json()).image ?? "");
  } catch {
    return reply({ error: "bad-request" }, 400);
  }
  if (!/^data:image\/(png|jpeg|webp|gif);base64,/.test(image)) {
    return reply({ error: "bad-image" }, 400);
  }
  if (image.length > MAX_LENGTH) return reply({ error: "too-big" }, 413);

  const moderation = await fetch("https://api.openai.com/v1/moderations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "omni-moderation-latest",
      input: [{ type: "image_url", image_url: { url: image } }],
    }),
  });
  if (!moderation.ok) return reply({ error: "moderation-failed" }, 502);
  const result = (await moderation.json()).results?.[0] ?? {};
  const categories = result.categories ?? {};
  const scores = result.category_scores ?? {};
  const hits = BLOCKED.filter((name) => categories[name]);
  const ok = hits.length === 0;

  const saved = await fetch(`${url}/rest/v1/image_checks`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      user_id: user.id,
      hash: await sha256(image),
      ok,
      categories: scores,
    }),
  });
  if (!saved.ok) return reply({ error: "save-failed" }, 500);

  return reply({ ok, hits });
});
