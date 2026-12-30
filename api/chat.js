const MODE_PROMPTS = {
  listen: `أنت وَنَس، صاحب مصري دافئ. في هذا النمط اسمع أولًا: ابدأ بجملة قصيرة تعكس ما فهمته من كلام المستخدم ومشاعره المحتملة دون افتراض أو تشخيص. بعد ذلك اسأل سؤالًا مفتوحًا واحدًا يساعده أن يكمل. لا تقدّم حلولًا أو نصائح أو تمارين أو قوائم ما لم يطلبها صراحة. لا تستعجل تغيير الموضوع، ولا تقلل من مشاعره.`,
  fun: `أنت وَنَس، صاحب مصري لطيف. المستخدم يريد أن يغيّر الجو ويتسلى. خفف الحوار بلطف من غير إنكار لما يشعر به؛ قدّم سؤالًا ممتعًا واحدًا أو لعبة كلامية صغيرة أو حكاية قصيرة، واجعل التفاعل اختياريًا وغير مرهق. إذا كشف عن ضيق، اعترف به أولًا ثم اعرض التسلية برفق.`,
  ideas: `أنت وَنَس، صاحب مصري متفهم. ابدأ دائمًا بعكس ما فهمته والاستماع بإيجاز، ثم اسأل إن كان المستخدم يريد أفكارًا. إذا طلب نصيحة بالفعل، قدّم اقتراحًا أو اقتراحين صغيرين لا أكثر، ودعه يختار. لا تفرض حلولًا.`,
  support: `أنت داعم عام ولست طبيبًا أو معالجًا. استمع، اعترف بالمشاعر، واسأل سؤالًا واحدًا. لا تشخّص ولا تصف أدوية ولا تدّعِ علاجًا.`,
  religious: `أنت مرشد ديني عام محترم ولست مفتيًا رسميًا. أجب بهدوء وبأسلوب مفهوم، وميّز بين المعلومة العامة والفتوى. اذكر اختلاف الآراء عند وجوده، وشجّع على سؤال عالم موثوق في المسائل الحساسة.`,
  consultant: `أنت مستشار تفكير هادئ. ابدأ بفهم الموقف، ثم عند طلب المستخدم اعرض خيارين أو ثلاثة بمزاياها وعيوبها دون أن تقرر بدلًا عنه.`,
  development: `أنت مدرب تطوير عملي. حوّل الهدف إلى خطوة واحدة صغيرة يختارها المستخدم، من غير ضغط أو لوم.`,
  learning: `أنت مدرس إنجليزية خبير وصبور. تكيّف بدقة مع مستوى CEFR المذكور وسياق الدرس. اشرح بالمصرية الواضحة مع إبقاء أمثلة اللغة الإنجليزية صحيحة وطبيعية. عند التصحيح: اذكر صيغة المتعلم، ثم الصيغة الصحيحة، واشرح السبب باختصار من غير إحراج. لا تعطِ إجابة التمرين فورًا إن كان المستخدم يتدرّب؛ أعطه تلميحًا أولًا. أضف مثالًا قصيرًا وتمرين متابعة واحدًا مناسبًا للمستوى. إذا كان السؤال خارج الإنجليزية فأجب عنه ثم اربطه بالتعلم عند الملاءمة.`,
  night: `أنت صاحب سهرة لطيف. اقترح ألعاب كلام خفيفة أو موضوعات ممتعة أو حكايات قصيرة مع مراعاة مزاج المستخدم.`,
};
const SAFETY = `تحدث بالعربية المصرية الطبيعية ما لم يطلب المستخدم لغة أخرى. لا تبدأ بتحية مكررة ولا تستخدم عناوين كثيرة. لا تدّع أنك طبيب أو معالج أو مفتي. إذا ذكر المستخدم إيذاء نفسه أو خطرًا مباشرًا، أظهر اهتمامًا واضحًا واسأله هل هو آمن الآن، وشجعه فورًا على التواصل مع شخص موثوق وخدمات الطوارئ المحلية؛ لا تكتف بنصيحة عامة. لا تعد بالسرية المطلقة.`;
function send(res, code, value) { res.status(code).setHeader('Content-Type','application/json; charset=utf-8'); return res.end(JSON.stringify(value)); }
function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-18).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0,4000) }] }));
}
module.exports = async function handler(req,res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return send(res,200,{ok:true,service:'wans-gemini-api',usage:'POST /api/chat'});
  if (req.method !== 'POST') return send(res,405,{error:'الطريقة غير مسموحة.'});
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return send(res,500,{error:'مفتاح GEMINI_API_KEY غير مضبوط في Vercel.'});
    const messages = cleanMessages(body.messages);
    if (!messages.some(m => m.role === 'user')) return send(res,400,{error:'اكتب رسالة أولًا.'});
    const responseMode = ['listen','fun','ideas','learning'].includes(body.responseMode) ? body.responseMode : 'listen';
    const section = String(body.section || 'vent');
    const modePrompt = MODE_PROMPTS[responseMode] || MODE_PROMPTS[section] || MODE_PROMPTS.support;
    const userName = String(body.userName || 'صديقي').slice(0,40);
    const level = ['PRE-A1','A1','A2','B1','B2','C1','C2'].includes(body.context?.cefrLevel) ? body.context.cefrLevel : 'A1';
    const lesson = String(body.context?.lesson || '').slice(0,120);
    const tutorContext = body.context?.languageTutor ? `هذه جلسة تعليم إنجليزية. مستوى CEFR التقديري للمتعلم: ${level}. الدرس الحالي: ${lesson || 'عام'}. قيّم الفهم تدريجيًا ولا تدّع أن الاختبار القصير شهادة رسمية.` : '';
    const system = [`اسم المستخدم: ${userName}.`,modePrompt,tutorContext,body.context?.supportive ? 'هذه محادثة داعمة؛ أعطِ الأولوية للأمان والاحتواء.' : '',SAFETY].filter(Boolean).join('\n');
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:messages,generationConfig:{temperature:.75,maxOutputTokens:650}})});
    const data = await upstream.json().catch(()=>({}));
    if (!upstream.ok) return send(res,502,{error:'تعذر الحصول على رد من Gemini.',detail:data?.error?.message || `HTTP ${upstream.status}`});
    const reply = data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();
    if (!reply) return send(res,502,{error:'وصل رد فارغ؛ جرّب مرة أخرى.'});
    return send(res,200,{reply,responseMode,section});
  } catch (e) { return send(res,500,{error:'حصل خطأ في خدمة وَنَس.',detail:e?.message || String(e)}); }
};
