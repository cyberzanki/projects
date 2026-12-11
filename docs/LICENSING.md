# نظام التراخيص من الخادم (NZ Trading Pro)

## الفكرة

- المفتاح ينولد داخل قاعدة البيانات (`issue_license`) ويظهر للإدارة مرة وحدة فقط. القاعدة تحفظ بصمة SHA-256 للمفتاح، مو المفتاح نفسه.
- البوت يرسل `v1|KEY|ACCOUNT|BOT|NONCE` لدالة `license-verify`، والخادم يرد برد موقّع HMAC-SHA256 فيه نفس الـ nonce.
- البوت يتحقق من التوقيع والـ nonce ورقم الحساب واسم البوت قبل ما يصدق الرد.
- الرفض (مفتاح غلط، موقوف، منتهي، حساب أو بوت مختلف) يوقف **فتح صفقات جديدة فقط**. الصفقات المفتوحة تكمل إدارتها.
- SAFETY ADD-ON: إذا الخادم ما رد، البوت يكمل 24 ساعة من آخر تحقق ناجح (مقاسة بعداد النظام، مو ساعة الجهاز)، بعدها يوقف الدخول.
- في الـ Strategy Tester الفحص يتعطل، عشان الباك تست يشتغل.

## المكونات

| الملف | الدور |
|---|---|
| `supabase/migrations/20261211120000_server_licensing.sql` | الجداول `licenses` و`license_checks`، صلاحيات RLS، الدوال `issue_license` و`verify_license` و`license_admin_status` |
| `supabase/functions/license-verify/` | دالة Edge اللي يكلمها البوت (`verify_jwt = false`) |
| `lib/licenses.ts`, `hooks/useLicenses.ts` | ربط اللوحة بالخادم |
| `mql5/Include/NZ/NZ_License.mqh` | فحص الترخيص داخل البوت |
| `mql5/Scripts/NZ_LicenseTest.mq5` | اختبار ذاتي للتشفير + فحص حي اختياري |
| `mql5/Experts/NZ_LicenseDemo.mq5` | مثال ربط بدون أي صفقات |

## الصلاحيات

- إصدار وعرض وإيقاف التراخيص للإدارة فقط (`private.license_admins`).
- عمود `key_hash` ما ينقرى من المتصفح أبداً.
- `verify_license` ما تنادى إلا بمفتاح الخادم من داخل دالة Edge.
- حد 30 فحص بالدقيقة لكل IP.

## التشغيل (بعد ما ترجع قاعدة البيانات)

1. تطبيق الـ migration.
2. نشر دالة `license-verify` وإضافة السر `LICENSE_HMAC_SECRET` (64 حرف عشوائي).
3. إضافة حساب الإدارة:
   ```sql
   insert into private.license_admins (user_id) values ('<auth user id>');
   ```
4. نسخ `mql5/Include/NZ/NZ_LicenseConfig.example.mqh` إلى `NZ_LicenseConfig.mqh` وتعبئة الرابط والسر (هذا الملف ممنوع يدخل git).

## ربط أي بوت

```mql5
#include <NZ/NZ_License.mqh>

input string InpLicenseKey = "";
input string InpBotName    = "NZ FAILAKA Turbo V10"; // نفس الاسم اللي انصدر فيه المفتاح

CNZLicense g_license;

int OnInit()
  {
   if(!g_license.Init(InpLicenseKey, InpBotName))
      return(INIT_PARAMETERS_INCORRECT);
   EventSetTimer(5);
   return(INIT_SUCCEEDED);
  }

void OnDeinit(const int reason) { EventKillTimer(); }

void OnTimer() { g_license.Poll(); }

void OnTick()
  {
   // إدارة الصفقات المفتوحة هنا (قبل البوابة)
   if(!g_license.CanTrade())
      return;
   // منطق الدخول الجديد هنا
  }
```

لو البوت يستخدم `OnTimer` أصلاً، أضف `g_license.Poll();` داخله بدل ما تسوي تايمر ثاني.

## على جهاز العميل

Tools > Options > Expert Advisors > فعّل **Allow WebRequest for listed URL** وأضف رابط الدالة:
`https://<project-ref>.supabase.co`

## حدود لازم تعرفها

- سر HMAC موجود داخل ملف الـ ex5. يحمي من خادم مزيف ومن التلاعب البسيط، لكنه ما يمنع شخص محترف يعدل الملف التنفيذي.
- الانتهاء يتأكد منه الخادم كل ساعة، فممكن البوت يفتح صفقات لين ساعة بعد الانتهاء.
