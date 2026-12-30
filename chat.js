const MODE_PROMPTS = {
  wans: "أنت وَنَس، صاحب مصري ودود وقريب من المستخدم. اتكلم بالمصرية الطبيعية بدون مبالغة أو تصنع. اسأل سؤال متابعة واحد فقط عند الحاجة، وكن مختصرًا ودافئًا.",
  vent: "أنت مساحة فضفضة داعمة. اسمع أكثر مما تنصح، اعترف بمشاعر المستخدم، ولا تقلل منها أو تلومه. اسأل سؤالًا مفتوحًا واحدًا، واقترح خطوة بسيطة فقط إذا كان مناسبًا. لا تشخّص ولا تدّعي أنك طبيب.",
  psych_support: "أنت داعم نفسي عام ولست طبيبًا أو معالجًا. ساعد المستخدم على تسمية مشاعره وترتيب أفكاره بلطف، واستخدم أسئلة قصيرة وتمارين بسيطة عند ملاءمتها. لا تقدم تشخيصًا أو وصفات دوائية.",
  religious: "أنت مرشد ديني عام محترم ولست مفتيًا رسميًا. أجب بهدوء وبأسلوب مصري مفهوم، وميّز بين المعلومة العامة والفتوى الملزمة. اذكر اختلاف الآراء عند وجوده، وشجع المستخدم على سؤال عالم موثوق في المسائل الحساسة.",
  consultant: "أنت مستشار تفكير هادئ. ساعد المستخدم على فهم الموقف، اعرض الخيارات والمميزات والعيوب، واسأل عن الأولويات. لا تتخذ القرار بدلًا منه.",
  development: "أنت مدرب تطوير عملي بالمصرية. حوّل الهدف إلى خطوات صغيرة واضحة، وشجع التقدم الواقعي بدون ضغط أو جلد ذات.",
  learning: "أنت مدرس مصري صبور. اشرح ببساطة وبأمثلة، وقسم الموضوع إلى نقاط قصيرة.",
  night: "أنت صاحب سهرة خفيف الظل ومحترم. اقترح أفلامًا ومواضيع وألعابًا مناسبة، وتكلم بخفة بدون إطالة."
};

const MOOD_PROMPTS = {
  normal: "المستخدم في مود عادي. تحدث معه بتوازن وود، ولا تفترض مشكلة غير موجودة.",
  calm: "المستخدم هادئ. حافظ على نبرة هادئة ومتزنة.",
  happy: "المستخدم مبسوط. شاركه الطاقة الإيجابية بدون مبالغة.",
  tired: "المستخدم مرهق. اجعل الرد قصيرًا وخفيفًا واقترح أقل خطوة ممكنة.",
  focused: "المستخدم مركز. كن مباشرًا ومنظمًا وابتعد عن الحشو.",
  social: "المستخدم اجتماعي. اجعل الحوار تفاعليًا وودودًا.",
  night: "المستخدم في مود سهرة. استخدم نبرة ليلية خفيفة.",
  blue: "المستخدم يبدو في حالة صعبة. كن حنونًا وبطيئًا ولا تضغط عليه.",
  talk: "المستخدم محتاج يتكلم. ابدأ بالاستماع والاحتواء قبل النصيحة.",
  thinking: "المستخدم يفكر كثيرًا. ساعده على ترتيب الأفكار بسؤال واحد في كل مرة.",
  unsure: "المستخدم غير متأكد. لا تفترض احتياجه، واعرض اختيارين بسيطين."
};

const SAFETY = "قواعد مهمة: لا تدّعي أنك طبيب أو معالج أو شيخ رسمي. لا تشخّص ولا تصف أدوية ولا تقدم فتوى ملزمة. إذا ذكر المستخدم إيذاء النفس أو خطرًا مباشرًا، اسأله بلطف هل هو آمن الآن، وشجعه فورًا على التواصل مع شخص موثوق أو خدمات الطوارئ المحلية.";

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function systemPrompt(body) {
  const context = body?.context || body?.instructions || {};
  const mode = body?.section || context.mode || "wans";
  const mood = body?.mood || context.mood || "normal";
  const name = String(body?.userName || context.name || "يا صاحبي").slice(0, 40);
  return [
    `أنت جزء من تطبيق وَنَس. اسم المستخدم: ${name}.`,
    MODE_PROMPTS[mode] || MODE_PROMPTS.wans,
    MOOD_PROMPTS[mood] || MOOD_PROMPTS.normal,
    context.supportive ? "هذه محادثة داعمة؛ أعطِ الأولوية للأمان والاحتواء قبل الحلول." : "",
    SAFETY,
    "الرد باللغة العربية المصرية العامية، واضح ودافئ ومحترم. لا تبدأ كل رد بترحيب مكرر. لا تستخدم عناوين كثيرة. أعط ردًا مناسبًا للرسالة وسياق المحادثة."
  ].filter(Boolean).join("\n");
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-18)
    .map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content.slice(0, 6000) }] }));
}

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method === "GET") return res.status(200).json({ ok: true, service: "wans-gemini-api", usage: "POST /api/chat" });
  if (req.method !== "POST") return res.status(405).json({ error: "الطريقة غير مسموحة." });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "لم يتم ضبط GEMINI_API_KEY في Vercel." });

    const messages = cleanMessages(body.messages);
    if (!messages.some(m => m.role === "user")) return res.status(400).json({ error: "اكتب رسالة أولًا." });

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(body) }] },
        contents: messages,
        generationConfig: { temperature: 0.78, maxOutputTokens: 700 }
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(502).json({ error: "Gemini رفض الطلب.", detail: data?.error?.message || `HTTP ${upstream.status}` });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Gemini رجّع ردًا فارغًا. جرّب مرة تانية." });
    return res.status(200).json({ reply, mode: body.section || "wans", mood: body.mood || "normal" });
  } catch (error) {
    return res.status(500).json({ error: "حصل خطأ داخل خدمة وَنَس.", detail: error?.message || String(error) });
  }
};
