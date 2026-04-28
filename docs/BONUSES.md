# Course bonuses checklist — Nexora Commerce

**Arabic summary / ملخص عربي**

| المطلوب (Bonus) | ما تم في المشروع | أين تلقاه |
|------------------|------------------|-----------|
| **Swagger API documentation** | OpenAPI 3 عبر `swagger-jsdoc` + مسارات يدوية مدمجة | شغّل الـ backend ثم افتح **`http://localhost:5000/api/docs`** (انظر `app.js`). |
| **Postman / Insomnia / Apidog collection** | ملف جاهز للاستيراد | [`docs/postman/Nexora-Commerce.postman_collection.json`](./postman/Nexora-Commerce.postman_collection.json) + [`docs/postman/README.md`](./postman/README.md) |
| **قاعدة البيانات عبر متغيرات البيئة** | `dotenv` في `server.js` / الإعداد؛ أسرار في `.env` (غير مرفوع) وقالب في `backend/.env.example` | `backend/.env.example`, `backend/src/config/index.js` |
| **اختبارات + تشغيل ناجح** | `npm test` — تغطية إضافية لنقاط API و**رفع الصور** (multer) | `backend/src/tests/integration/upload.admin.api.test.js`, `endpoints.bonus.test.js`, وباقي ملفات `src/tests/` |

---

## 1. Swagger (تشغيل وعرض)

```bash
cd backend && npm run dev
# ثم من المتصفح:
# http://localhost:5000/api/docs
```

الملفات: `backend/src/config/swagger.js`, `backend/src/config/swagger.manual.paths.js`.

---

## 2. Postman / Insomnia / Apidog

1. استورد `docs/postman/Nexora-Commerce.postman_collection.json`.
2. عيّن المتغيرات `base_url` و `access_token` (انظر `docs/postman/README.md`).

---

## 3. أمان اتصال قاعدة البيانات

- لا ترفع `backend/.env` إلى Git (موجود في `.gitignore`).
- انسخ `backend/.env.example` إلى `.env` واملأ `MONGODB_URI` و `JWT_SECRET` محلياً أو على السيرفر.

---

## 4. الاختبارات (جودة الكود)

```bash
cd backend && npm test
```

- **رفع الصور / معالجة الملفات:** `upload.admin.api.test.js` يختبر PNG صالح، عدم إرسال ملف، ورفض نوع غير مسموح.
- **تغطية endpoints إضافية:** `endpoints.bonus.test.js` + اختبارات الـ integration الموجودة مسبقاً.

---

## 5. وثائق إضافية للمشروع

| ملف | الغرض |
|-----|--------|
| [API-DOCUMENTATION.md](./API-DOCUMENTATION.md) | توثيق قوالب الطلبات/الاستجابات |
| [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md) | مخطط MongoDB |
| [FUNCTIONAL-REQUIREMENTS.md](./FUNCTIONAL-REQUIREMENTS.md) | FRD |
| [TECHNICAL-REQUIREMENTS.md](./TECHNICAL-REQUIREMENTS.md) | TRD + Mermaid |
