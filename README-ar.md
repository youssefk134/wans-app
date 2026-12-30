# وَنَس — نشر Vercel + Gemini

## شكل الملفات المطلوب داخل جذر مستودع GitHub

يجب أن تظهر هذه الملفات مباشرة في الصفحة الرئيسية للمستودع، لا داخل مجلد إضافي:

```text
index.html
package.json
vercel.json
.env.example
api/
  chat.js
```

## خطوات النشر المختصرة

1. ارفع الملفات المفكوكة إلى مستودع GitHub، مع ترك مجلد `api` كما هو. بعد الرفع اضغط **Commit changes**، وتأكد أن الفرع اسمه `main` وأن المستودع لم يعد فارغًا.
2. في Vercel اختر **Add New → Project → Import Git Repository**، ثم اختر المستودع. إذا ظهر **Framework Preset** اختر **Other**، واترك Root Directory على `./`، ثم اضغط **Deploy**.
3. بعد إنشاء المشروع، افتح **Settings → Environment Variables** وأضف:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** مفتاح Gemini الخاص بك من Google AI Studio.
4. احفظ المتغير، ثم افتح **Deployments** واختر **Redeploy** لآخر نشر.
5. افتح رابط موقعك. لاختبار الدالة افتح `https://اسم-مشروعك.vercel.app/api/chat`؛ يجب أن يظهر JSON فيه `ok: true`.

## لو ظهر خطأ عن branch أو commit

ارجع إلى GitHub وافتح المستودع. إذا ظهرت رسالة أن المستودع فارغ، ارفع الملفات أعلاه واضغط **Commit changes** أولًا. وإذا كان هناك فرع غير `main`، اختر الفرع الموجود فعلًا عند الاستيراد في Vercel. لا ترفع ملف ZIP وحده؛ يجب أن تكون الملفات مفكوكة وفي جذر المستودع.

## مهم

لا تضع مفتاح Gemini في `index.html` ولا ترفعه إلى GitHub. يُضاف فقط إلى Environment Variables في Vercel. يعمل التطبيق داخل Acode عبر رابط Vercel المنشور، بينما حفظ الملاحظات والإعدادات يبقى محليًا في المتصفح.
