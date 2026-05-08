# 🧬 CancerRisk AI — Demo

نظام تقييم مخاطر السرطان بالذكاء الاصطناعي  
**مشروع بحثي تعليمي — لا يُستخدم للتشخيص الطبي الفعلي**

---

## 🚀 النشر على GitHub Pages (خطوة بخطوة)

### الخطوة 1 — إنشاء Repository

1. افتح [github.com/new](https://github.com/new)
2. اسم الـ repository: `cancer-risk-demo`
3. اضبطه على **Public**
4. اضغط **Create repository**

---

### الخطوة 2 — رفع الملفات

**الطريقة الأسهل (بدون Git):**

1. بعد إنشاء الـ repository، اضغط **uploading an existing file**
2. اسحب وأفلت الملفات الثلاثة:
   - `index.html`
   - `style.css`
   - `app.js`
3. اكتب في Commit message: `initial commit`
4. اضغط **Commit changes**

**أو عبر Terminal:**
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/USERNAME/cancer-risk-demo.git
git push -u origin main
```

---

### الخطوة 3 — تفعيل GitHub Pages

1. اذهب إلى **Settings** في الـ repository
2. من القائمة الجانبية اختر **Pages**
3. تحت **Source** اختر: `Deploy from a branch`
4. اختر branch: `main` والمجلد: `/ (root)`
5. اضغط **Save**

---

### الخطوة 4 — الرابط الجاهز

بعد دقيقتين تقريباً، سيكون Demo متاحاً على:

```
https://USERNAME.github.io/cancer-risk-demo
```

استبدل `USERNAME` باسم مستخدمك على GitHub

---

## 📁 هيكل المشروع

```
cancer-risk-demo/
├── index.html    ← الصفحة الرئيسية
├── style.css     ← التصميم
├── app.js        ← منطق التنبؤ
└── README.md     ← هذا الملف
```

---

## 🧠 عن النموذج

| المعيار | Cancer Type | Risk Level |
|---------|-------------|------------|
| الخوارزمية | XGBoost | Logistic Regression |
| الدقة (Accuracy) | 78.5% | 82.8% |
| F1-macro | 0.769 | 0.715 |
| عدد الفئات | 5 أنواع | 3 مستويات |

### المتغيرات المستخدمة (16 متغير)
- العمر، الجنس، BMI
- التدخين، الكحول، السمنة
- النظام الغذائي (لحوم، ملح، خضار)
- النشاط البدني، الكالسيوم
- التلوث الجوي، المخاطر المهنية
- التاريخ العائلي، BRCA، H. Pylori

### أهم المتغيرات (Feature Importance)
1. التدخين / الكحول
2. التلوث الجوي
3. الجنس
4. النظام الغذائي
5. التاريخ العائلي

---

## ⚠️ إخلاء المسؤولية

هذا المشروع **بحثي وتعليمي بحت**.  
- البيانات المستخدمة اصطناعية (synthetic)
- النموذج المدمج في Demo هو محاكاة مبنية على feature importances
- **لا يُستخدم هذا النظام للتشخيص الطبي الفعلي تحت أي ظرف**
- يجب دائماً استشارة طبيب مختص

---

## 🔧 التطوير المستقبلي

- [ ] ربط API النموذج الحقيقي المدرب
- [ ] إضافة SHAP values حقيقية
- [ ] دعم اللغة الإنجليزية
- [ ] إضافة Calibration curves
- [ ] تحسين نموذج Skin Cancer (F1=57%)

---

*Built with HTML · CSS · Vanilla JS · No frameworks*
