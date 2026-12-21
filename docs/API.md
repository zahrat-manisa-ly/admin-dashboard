# توثيق API

المصدر: `WALLET_REWARDS_OPERATIONS_PAYMENTS_API.md` و`latest_updates_dec.md`.

كل المسارات تبدأ بـ `/api/v1`.  
المسارات المحمية تحتاج `Authorization: Bearer <token>` وقبول الشروط الحالية.

| الجمهور | الشرط |
| --- | --- |
| عميل | حساب عميل |
| أدمن المحفظة | مالك أو موظف بصلاحية `wallet:manage` |
| أدمن المدفوعات | صلاحية `payments:manage` |

- مبالغ الطلبات أعداد صحيحة بالوحدات الصغرى. الدينار الليبي = 1000 وحدة صغرى.
- بعض أرصدة المحفظة تُرجع كسلاسل عشرية.
- العمليات المعلّمة بـ `Idempotency-Key` تُعاد بنفس المفتاح عند إعادة المحاولة.
- الترقيم: `{"items":[...],"total":1,"page":1,"size":50,"pages":1}`
- الأخطاء عادة: `{"detail":"message"}`. أخطاء التحقق: `{"detail":[...]}`

---

## 1. Auth

### `POST /auth/login`

**الهدف:** تسجيل دخول العميل بكلمة المرور.  
**الصلاحية:** عام.

**Request**

```json
{
  "email": "customer@example.com",
  "password": "********"
}
```

المصدر يذكر أن جسم الاعتماد مشترك مع مسار الأدمن، دون تفصيل كامل للحقول.

**Response:** نجاح الدخول، أو متابعة الشروط، أو تحدي MFA. التفاصيل الكاملة غير مذكورة في المصدر.

**أخطاء:** `401` بيانات غير صحيحة أو مسار خاطئ لنوع الحساب.

---

### `POST /auth/admin/login`

**الهدف:** تسجيل دخول الموظف أو المالك إلى لوحة الأدمن.  
**الصلاحية:** عام.

**Request:** نفس جسم اعتماد العميل.

**Response:** نفس تدفق `/auth/login`.

**أخطاء:** `401` بيانات غير صحيحة أو استخدام مسار العميل لحساب موظف/مالك.

---

### `POST /auth/token`

**الهدف:** مساعد Swagger للتطوير. يقبل نوعي الحساب.  
**الصلاحية:** تطوير.

**Request / Response:** غير مفصّلين في المصدر.

---

### `DELETE /auth/me`

**الهدف:** جدولة حذف حساب العميل مع فترة سماح.  
**الصلاحية:** عميل فقط. يتطلب كلمة المرور.

**Request:** كلمة المرور مطلوبة. شكل الجسم غير مفصّل في المصدر.

**Response:** غير مفصّل في المصدر.

**أخطاء:** حساب المالك مرفوض.

---

## 2. Users

### `GET /admin/users`

**الهدف:** قائمة موحّدة للموظفين والعملاء. المالكون مستبعدون.  
**الصلاحية:** أدمن.

**Request — Query**

| الحقل | الوصف |
| --- | --- |
| `page`, `size` | ترقيم |
| `account_type` | `customer` أو `employee`. عند الحذف تُرجع المجموعتان |
| `search` | بحث جزئي غير حسّاس لحالة الأحرف على الاسم والهاتف والإيميل. مهنة الموظف قابلة للبحث. البحث العربي يتجاهل التشكيل والتطويل ويوحّد أشكال الألف والياء |
| `after_date` | تاريخ إنشاء شامل، `YYYY-MM-DD` بتوقيت UTC |
| `before_date` | تاريخ إنشاء شامل، `YYYY-MM-DD` بتوقيت UTC |

مثال: `/admin/users?account_type=customer&search=smith&after_date=2026-01-01&before_date=2026-01-31`

**Response**

```json
{
  "items": [
    {
      "account_type": "employee",
      "age": 30,
      "occupation": "Operations",
      "employee_id": "EMP-1",
      "roles": ["operations"],
      "is_owner": false
    },
    {
      "account_type": "customer",
      "age": null,
      "frozen": false
    }
  ],
  "total": 2,
  "page": 1,
  "size": 50,
  "pages": 1,
  "total_users": 10,
  "total_employees": 3,
  "total_customers": 7,
  "total_roles": 4,
  "pending_invitations": 1
}
```

- `age` تكون `null` إذا تاريخ الميلاد غير معروف. `date_of_birth` غير مُرجع.
- `frozen` تكون `null` إذا محفظة العميل لم تُنشأ بعد.
- مؤشرات KPI عامة ولا تتغير مع الفلتر أو البحث.

**أخطاء:** `422` نوع حساب غير صالح أو نطاق تاريخ معكوس.

المسار القديم `GET /admin/users/c` أُلغي. تفاصيل العميل تبقى على `GET /admin/users/c/{user_id}`.

---

### `GET /admin/users/c/{user_id}`

**الهدف:** قراءة تفاصيل عميل.  
**الصلاحية:** أدمن.

**Request:** لا يوجد جسم.

**Response:** غير مفصّل في المصدر.

---

### `POST /admin/users`

**الهدف:** دعوة موظف. الدعوة لا تنشئ الحساب.  
**الصلاحية:** أدمن.

**Request**

```json
{
  "email": "staff@example.com",
  "role_ids": ["00000000-0000-4000-8000-000000000001"]
}
```

يقبل فقط `email` و`role_ids` فريدة واحدة على الأقل.

**Response:** غير مفصّل في المصدر.

---

### `POST /customers/invitations`

**الهدف:** دعوة عميل. الدعوة لا تنشئ الحساب.  
**الصلاحية:** أدمن.

**Request**

```json
{
  "email": "customer@example.com"
}
```

**Response:** غير مفصّل في المصدر.

---

### `POST /users/invitations/accept`

**الهدف:** قبول الدعوة وإنشاء الحساب. البريد والأدوار تأتي من الدعوة.  
**الصلاحية:** عام عبر رمز الدعوة.

**Request — موظف**

```json
{
  "token": "invitation-token",
  "first_name": "Ali",
  "last_name": "Hassan",
  "password": "********",
  "confirm_password": "********",
  "terms_and_conditions": true,
  "username": "ali",
  "phone_number": "+218911234567",
  "date_of_birth": "1996-01-01",
  "occupation": "Operations",
  "employee_id": "EMP-1"
}
```

الحقول الإلزامية: `token`، الاسم الأول، اسم العائلة، كلمة المرور وتأكيدها، والموافقة على الشروط.  
العميل يمكنه إرسال الحقول الشخصية، ويُرفض `occupation` و`employee_id`.

**Response:** غير مفصّل في المصدر.

---

### `PATCH /admin/users/me`

**الهدف:** تحديث ملف الموظف الحالي.  
**الصلاحية:** موظف فقط.

**Request / Response:** غير مفصّلين في المصدر.

**أخطاء:** `403` لطلب عميل أو مالك.

---

### `DELETE /admin/users/me`

**الهدف:** حذف حساب الموظف الحالي فوراً.  
**الصلاحية:** موظف فقط.

**Request:** لا يوجد جسم مذكور.

**Response:** غير مفصّل في المصدر.

**أخطاء:** `403` لطلب عميل أو مالك. المالك لا يحذف نفسه.

---

### `PATCH /users/me`

**الهدف:** تحديث ملف العميل الحالي.  
**الصلاحية:** عميل فقط.

**Request / Response:** غير مفصّلين في المصدر.

**أخطاء:** `403` لطلب موظف أو مالك.

المسارات القديمة `PATCH /users/c/me` و`DELETE /users/me` محذوفة.

---

## 3. Reviews

### `POST /reviews`

**الهدف:** إنشاء تقييم من عميل.  
**الصلاحية:** عميل فقط.

**Request**

```json
{
  "score": 4.5
}
```

الدرجة من 1 إلى 5 بخطوة 0.5. باقي الحقول غير مفصّلة في المصدر.

**Response:** غير مفصّل في المصدر.

**أخطاء:** `403 Permission denied` إذا كان المستدعي أدمن أو مالك، حتى لو كانت الدرجة غير صالحة. خارج النطاق: `Score must be between 1 and 5.`

---

## 4. Admin wallet customers

### `GET /admin/wallet/customers`

**الهدف:** قائمة محافظ العملاء مع رمز المحفظة وحالة KYC والتجميد.  
**الصلاحية:** أدمن المحفظة.

**Request — Query**

| الحقل | الوصف |
| --- | --- |
| `page`, `size` | ترقيم |
| `search` | جزء من رمز المحفظة الرقمي |
| `kyc_verified` | `true` أو `false` |
| `frozen` | `true` أو `false` |

مثال: `/admin/wallet/customers?search=9023&kyc_verified=false&frozen=false&page=1&size=50`

**Response**

```json
{
  "items": [
    {
      "wallet_code": "123456789015",
      "kyc_verified": false,
      "frozen": false
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

الفلترة تتم قبل الترقيم، لذلك `total` و`pages` يصفان النتائج بعد الفلتر.

---

### `GET /admin/wallet/configuration`

**الهدف:** كان يعيد إعدادات تكامل المحفظة العامة.  
**الحالة:** محذوف. محفظة التاجر ما زالت متاحة عبر مسار القراءة الخاص بها، وهذا المسار غير مذكور في الملفين.

---

## 5. Wallet rewards

طلب مدفوع مؤهل غير تجريبي، أو دعوة مقبولة، ينشئ مكافأة معلّقة حسب القاعدة النشطة. العامل ينقل المبلغ من محفظة التاجر ثم تصبح المكافأة `posted`. العميل لا ينشئ المكافآت مباشرة. الإحالة يجب ربطها قبل أول شراء مدفوع.

### `GET /wallet/me/rewards`

**الهدف:** قراءة رصيد محفظة المكافآت.  
**الصلاحية:** عميل.

**Request:** لا يوجد جسم.

**Response**

```json
{
  "wallet_id": "00000000-0000-4000-8000-000000000001",
  "currency_code": "LYD",
  "book_balance_minor": "2000",
  "reserved_minor": "0",
  "available_balance_minor": "2000"
}
```

**أخطاء:** `404` محفظة المكافآت غير متاحة؛ `401`/`403`.

---

### `GET /wallet/me/rewards/history`

**الهدف:** قراءة سجل دفتر المكافآت.  
**الصلاحية:** عميل.

**Request — Query:** `limit` من 1 إلى 100، و`before_journal_id` اختياري.

**Response**

```json
{
  "currency_code": "LYD",
  "items": [
    {
      "journal_id": "00000000-0000-4000-8000-000000000002",
      "created_at": "2026-12-17T10:00:00Z",
      "book_change_minor": "2000",
      "status": "posted"
    }
  ],
  "next_before_journal_id": null
}
```

**أخطاء:** `404` المحفظة غير موجودة؛ `422` استعلام غير صالح.

---

### `GET /wallet/me/rewards/awards`

**الهدف:** قراءة نشاط المكافآت.  
**الصلاحية:** عميل.

**Request — Query:** `page`، و`size` من 1 إلى 100.

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000003",
      "action": "order.paid",
      "amount_minor": 2000,
      "status": "posted",
      "created_at": "2026-12-17T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

**أخطاء:** `422` ترقيم غير صالح.

---

### `POST /wallet/me/rewards/transfers`

**الهدف:** إنشاء تحويل مكافأة ومعاينة الرسوم.  
**الصلاحية:** عميل.  
**Header:** `Idempotency-Key`

**Request — إلى المحفظة الرئيسية**

```json
{
  "destination": "main",
  "amount_minor": 1000
}
```

**Request — إلى صديق**

```json
{
  "destination": "friend",
  "recipient_wallet_code": "123456789015",
  "amount_minor": 1000
}
```

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000004",
  "kind": "transfer",
  "status": "needs_confirmation",
  "pending_action": null,
  "currency_code": "LYD",
  "amount_minor": "1000",
  "fee_minor": "0",
  "total_deduction_minor": "1000",
  "sender_name": "Customer",
  "recipient_name": "Friend",
  "created_at": "2026-12-17T10:00:00Z",
  "expires_at": "2026-12-17T10:05:00Z"
}
```

**أخطاء:** `422` مبلغ/رمز/وجهة غير صالحة؛ `409` محفظة غير متاحة أو رصيد غير كافٍ أو معاينة منتهية أو تعارض مفتاح؛ `404` المستلم غير موجود.

تأكيد التحويل: `POST /wallet/me/transfers/{transfer_id}/confirm` بدون جسم، ويعيد كائن التحويل.  
متابعة الحالة: `GET /wallet/me/transfers`.  
التأكيد قد يرجع `409` لمعاينة منتهية أو رصيد غير كافٍ أو عملية مُرسلة مسبقاً.

---

### `POST /wallet/me/referrals`

**الهدف:** ربط مُحيل قبل أول شراء مدفوع.  
**الصلاحية:** عميل.

**Request**

```json
{
  "referrer_wallet_code": "123456789015"
}
```

**Response** `201`

```json
{
  "status": "linked"
}
```

**أخطاء:** `422` رمز غير صالح أو إحالة ذاتية؛ `409` مربوط مسبقاً أو أول شراء دُفع مسبقاً؛ `404` المُحيل غير متاح.

---

### `GET /wallet/me/referrals`

**الهدف:** التحقق هل المُحيل مربوط.  
**الصلاحية:** عميل.

**Request:** لا يوجد جسم.

**Response**

```json
{
  "linked": true
}
```

**أخطاء:** `401`/`403`.

---

## 6. Admin wallet reward

قراءة القواعد ثم تحديث قاعدة لحدث مستقبلي. عند التفعيل تُحدد طريقة واحدة موجبة فقط. تغيير القاعدة لا يعيد حساب المكافآت السابقة.

- `basis_points`: نسبة بأجزاء من المئة من النسبة.
- `fixed_minor`: مبلغ ثابت.

### `GET /admin/wallet/reward-rules`

**الهدف:** عرض قواعد المكافآت الحالية.  
**الصلاحية:** `wallet:manage`

**Request:** لا يوجد جسم.

**Response**

```json
[
  {
    "action": "order.paid",
    "enabled": true,
    "basis_points": 100,
    "fixed_minor": 0
  }
]
```

**أخطاء:** `401`/`403`.

---

### `PUT /admin/wallet/reward-rules/{action}`

**الهدف:** إنشاء أو تحديث قاعدة.  
**الصلاحية:** `wallet:manage`  
**`action`:** `order.paid` أو `referral.qualified` أو `invitation.accepted`

**Request**

```json
{
  "enabled": true,
  "basis_points": 0,
  "fixed_minor": 2000
}
```

**Response**

```json
{
  "action": "referral.qualified",
  "enabled": true,
  "basis_points": 0,
  "fixed_minor": 2000
}
```

**أخطاء:** `422` إجراء غير مدعوم، أو الطريقتان موجبتان، أو التفعيل بدون مبلغ موجب، أو نسبة على `invitation.accepted`؛ `401`/`403`.

---

## 7. Admin wallet operation

مراجعة السحوبات المؤكدة وبيانات البنك، ثم الموافقة أو الرفض. بعد الموافقة يبدأ الصرف. يُرفع الإثبات قبل التسوية. التسوية تسجّل دفعة بنكية خارجية ولا ترسلها. إذا ضاع رد `start` لا يُعاد التحويل البنكي قبل قراءة السحب ومطابقة عمل البنك.

### `GET /admin/wallet/withdrawals`

**الهدف:** طابور السحوبات.  
**الصلاحية:** `wallet:manage`

**Request — Query:** `page`، `size` من 1 إلى 100، واختياري: `status`، `account_number`، `iban_number`، `user_name`.

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000010",
      "kind": "withdrawal",
      "status": "requested",
      "user_id": "00000000-0000-4000-8000-000000000011",
      "user_name": "Customer",
      "currency_code": "LYD",
      "amount_minor": "10000",
      "fee_minor": "0",
      "total_deduction_minor": "10000",
      "bankaccount_id": "00000000-0000-4000-8000-000000000012",
      "pending_action": null,
      "created_at": "2026-12-17T10:00:00Z",
      "expires_at": null,
      "evidence_path": "/api/v1/admin/wallet/withdrawals/00000000-0000-4000-8000-000000000010/evidence"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

**أخطاء:** `422` فلاتر غير صالحة؛ `401`/`403`.

---

### `GET /admin/wallet/withdrawals/{withdrawal_id}`

**الهدف:** تفاصيل السحب مع بيانات البنك الكاملة.  
**الصلاحية:** `wallet:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000010",
  "kind": "withdrawal",
  "status": "approved",
  "user_id": "00000000-0000-4000-8000-000000000011",
  "user_name": "Customer",
  "currency_code": "LYD",
  "amount_minor": "10000",
  "fee_minor": "0",
  "total_deduction_minor": "10000",
  "bankaccount_id": "00000000-0000-4000-8000-000000000012",
  "pending_action": null,
  "created_at": "2026-12-17T10:00:00Z",
  "expires_at": null,
  "evidence_path": "/api/v1/admin/wallet/withdrawals/00000000-0000-4000-8000-000000000010/evidence",
  "bank_details": {
    "bank_name": "Example Bank",
    "account_holder_name": "Customer",
    "account_number": "12345678",
    "account_type": "individual"
  }
}
```

**أخطاء:** `404` سحب غير موجود أو غير مؤكد؛ `503` بيانات البنك غير متاحة.

---

### `POST /admin/wallet/withdrawals/{withdrawal_id}/actions/{action}`

**الهدف:** تنفيذ إجراء على السحب.  
**الصلاحية:** `wallet:manage`  
**`action`:** `approve`، `reject`، `start`، `settle`، `fail`، `unknown`

**Request**

| الإجراء | الجسم |
| --- | --- |
| `approve` | `{}` أو فارغ |
| `reject` | `{"reason":"Bank details unverified"}` |
| `start` | `{"note":"Processing"}` أو فارغ |
| `settle` | `{"evidence_id":"00000000-0000-4000-8000-000000000030","note":"Paid"}` |
| `fail` | `{"evidence_reference":"BANK-DECLINED-123"}` |
| `unknown` | `{"note":"Awaiting bank"}` أو فارغ |

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000010",
  "kind": "withdrawal",
  "status": "payout_started",
  "pending_action": null,
  "currency_code": "LYD",
  "amount_minor": "10000",
  "fee_minor": "0",
  "total_deduction_minor": "10000",
  "bankaccount_id": "00000000-0000-4000-8000-000000000012",
  "user_id": "00000000-0000-4000-8000-000000000011",
  "created_at": "2026-12-17T10:00:00Z",
  "expires_at": null,
  "evidence_path": "/api/v1/admin/wallet/withdrawals/00000000-0000-4000-8000-000000000010/evidence",
  "payout_claimed": true
}
```

**أخطاء:** `422` إجراء/جسم غير متطابق؛ `404` السحب غير موجود؛ `409` انتقال غير صالح أو إجراء معلّق أو إثبات إعادة مختلف.

---

### `POST /admin/wallet/withdrawals/{withdrawal_id}/evidence`

**الهدف:** رفع إثبات الصرف.  
**الصلاحية:** `wallet:manage`

**Request:** `multipart/form-data` بالحقل `file`.  
الأنواع: JPEG أو PNG أو WebP أو PDF. الحد 10 MiB. لا يوجد جسم JSON.

**Response** `201`

```json
{
  "evidence_id": "00000000-0000-4000-8000-000000000030",
  "content_type": "application/pdf",
  "size": 12345
}
```

**أخطاء:** `404` السحب غير موجود؛ `409` الصرف لا ينتظر التسوية أو الإثبات مُرسل مسبقاً؛ `413` الملف أكبر من الحد؛ `422` ملف غير مدعوم أو ناقص.

---

### `GET /admin/wallet/withdrawals/{withdrawal_id}/evidence`

**الهدف:** جلب رابط تحميل مؤقت للإثبات.  
**الصلاحية:** `wallet:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "evidence_id": "00000000-0000-4000-8000-000000000030",
  "url": "https://example.invalid/temporary",
  "expires_in": 300,
  "content_type": "application/pdf",
  "size": 12345
}
```

**أخطاء:** `404` لا يوجد إثبات أو السحب غير موجود؛ `401`/`403`.

---

### `GET /admin/wallet/transfers`

**الهدف:** عرض التحويلات.  
**الصلاحية:** `wallet:manage`

**Request — Query:** `page`، `size`، واختياري: `status`، `sender_name`، `recipient_name`.

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000020",
      "kind": "transfer",
      "status": "posted",
      "pending_action": null,
      "currency_code": "LYD",
      "amount_minor": "1000",
      "fee_minor": "0",
      "total_deduction_minor": "1000",
      "sender_name": "A",
      "recipient_name": "B",
      "created_at": "2026-12-17T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

**أخطاء:** `422` فلتر غير صالح؛ `401`/`403`.

---

### `GET /admin/wallet/transfers/{transfer_id}`

**الهدف:** عرض تحويل واحد.  
**الصلاحية:** `wallet:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000020",
  "kind": "transfer",
  "status": "posted",
  "pending_action": null,
  "currency_code": "LYD",
  "amount_minor": "1000",
  "fee_minor": "0",
  "total_deduction_minor": "1000",
  "sender_name": "A",
  "recipient_name": "B",
  "created_at": "2026-12-17T10:00:00Z"
}
```

**أخطاء:** `404` التحويل غير موجود.

---

## 8. Payments

تدفق الطلب: قراءة طلب موجود، ثم checkout بطريقة `wallet` أو `tlync` أو `cash` مع مفتاح idempotency. المحفظة تعطي معاينة ثم تحتاج `/pay-wallet`. T-Lync يعطي إجراء استضافة. النقد ينتظر مراجعة الموظف. يُستطلع `/payments/me/{intent_id}` حتى `fulfilled` أو رفض نهائي. `payment_status: complete` من المزود قد يسبق اكتمال التنفيذ.

إنشاء إيداع المحفظة وقراءته من جهة العميل ليسا ضمن هذين الملفين. موافقة النقد تؤكد استلام المال. الرفض يترك المحفظة أو الطلب غير مدفوع.

### `POST /orders/me/test`

**الهدف:** إنشاء طلب تجريبي. للتطوير فقط.  
**الصلاحية:** عميل في بيئة التطوير.

**Request**

```json
{
  "amount_minor": 10000,
  "description": "Test purchase"
}
```

**Response** `201`

```json
{
  "id": "00000000-0000-4000-8000-000000000040",
  "amount_minor": 10000,
  "currency": "LYD",
  "description": "Test purchase",
  "is_test": true,
  "status": "pending",
  "checkout_id": null
}
```

**أخطاء:** `404` معطّل خارج التطوير؛ `422` مبلغ غير صالح.

---

### `GET /orders/me/{order_id}`

**الهدف:** قراءة طلب العميل ومعرّف الـ checkout.  
**الصلاحية:** عميل.

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000040",
  "amount_minor": 10000,
  "currency": "LYD",
  "description": "Purchase",
  "is_test": false,
  "status": "pending",
  "checkout_id": null
}
```

**أخطاء:** `404` الطلب غير موجود أو غير مملوك.

---

### `POST /orders/me/{order_id}/checkout`

**الهدف:** بدء دفع الطلب.  
**الصلاحية:** عميل.  
**Header:** `Idempotency-Key`

**Request**

```json
{
  "method": "wallet",
  "wallet_id": "00000000-0000-4000-8000-000000000001",
  "coupon_code": "SAVE10"
}
```

`method`: `wallet` أو `tlync` أو `cash`. `wallet_id` و`coupon_code` اختياريان.

**Response — wallet**

```json
{
  "id": "00000000-0000-4000-8000-000000000041",
  "method": "wallet",
  "fulfillment_status": "pending",
  "next_action": "confirm_wallet_payment",
  "amount_minor": "10000",
  "fee_minor": "0",
  "total_deduction_minor": "10000",
  "expires_at": "2026-12-17T10:05:00Z"
}
```

**Response — tlync:** يتضمن `payment_id` و`payment_status` و:

```json
{
  "next_action": {
    "type": "redirect",
    "url": "https://example.invalid/checkout"
  },
  "attempt_id": "..."
}
```

**Response — cash:** `purpose: "order_payment"` و`payment_status: "pending_approval"`.

**Response — طلب صفري بعد الخصم:** `order_id` و`status` و`next_action: "none"` وحقول التسعير.

**أخطاء:** `404` الطلب غير موجود؛ `409` تعارض مفتاح أو إرسال قائم أو معاينة منتهية؛ `422` طريقة/تواصل/كوبون غير صالح؛ `503` المزود أو المحفظة غير متاحين.

---

### `GET /payments/me/{intent_id}`

**الهدف:** استطلاع حالة دفع العميل.  
**الصلاحية:** عميل.

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000041",
  "method": "tlync",
  "purpose": "order_payment",
  "amount_minor": 10000,
  "currency": "LYD",
  "fulfillment_status": "fulfilled",
  "review_required": false,
  "payment_id": "provider-payment-id",
  "status": "complete",
  "payment_status": "complete",
  "next_action": {
    "type": "none",
    "url": null
  }
}
```

**أخطاء:** `404` الدفع غير موجود أو غير مملوك؛ أخطاء المزود قد تنتقل.

---

### `POST /payments/me/{intent_id}/pay-wallet`

**الهدف:** تأكيد معاينة الدفع بالمحفظة.  
**الصلاحية:** عميل.

**Request:** `{}` أو بدون جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000041",
  "fulfillment_status": "fulfilled"
}
```

**أخطاء:** `404` غير موجود أو غير مملوك؛ `409` معاينة قديمة أو رصيد غير كافٍ أو دفع مُرسل؛ `422` جسم غير فارغ.

---

### `POST /payments/me/{intent_id}/attempts/{attempt_id}/recover`

**الهدف:** استرداد checkout غير صالح لـ T-Lync.  
**الصلاحية:** عميل.

**Request**

```json
{
  "reason": "<SDK CheckoutIssueReason value>"
}
```

قيمة `reason` من تعداد OpenAPI.

**Response**

```json
{
  "payment_id": "provider-payment-id",
  "status": "pending",
  "payment_status": "incomplete",
  "next_action": {
    "type": "redirect",
    "url": "https://example.invalid/new-checkout"
  },
  "attempt_id": "new-attempt-id"
}
```

**أخطاء:** `404` الدفع أو الـ checkout غير موجود؛ `409` الدفع ليس T-Lync أو الاسترداد غير مسموح؛ `422` سبب غير صالح.

---

### `POST /payments/webhooks/tlync/{token}`

**الهدف:** استدعاء المزود العام. العملاء لا يستدعونه مباشرة.  
**الصلاحية:** عام عبر الرمز.

**Request:** كائن JSON يعرّفه المزود.

**Response**

```json
{
  "accepted": true,
  "payment_status": "complete"
}
```

**أخطاء:** `400` JSON غير صالح؛ `413` أكبر من 64 KiB؛ `415` نوع محتوى ليس JSON.

---

### `GET /payments/return/{return_token}`

**الهدف:** صفحة HTML عامة بعد الدفع المستضاف. ليست JSON API.  
**الصلاحية:** عام.

العودة إليها لا تؤكد الدفع. العميل يستطلع نقطة الحالة المصادَق عليها.

---

## 9. Admin deposits and cash review

### `GET /admin/wallet/deposits`

**الهدف:** قائمة الإيداعات المُرسلة.  
**الصلاحية:** `payments:manage`

**Request — Query:** `page`، `size`، واختياري: `method`، `status`.  
مثال: `?page=1&size=50&method=cash&status=pending_approval`

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000050",
      "method": "cash",
      "purpose": "wallet_deposit",
      "amount_minor": 10000,
      "currency": "LYD",
      "fulfillment_status": "pending_approval",
      "payment_status": "pending_approval",
      "user_id": "00000000-0000-4000-8000-000000000011",
      "created_at": "2026-12-17T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

**أخطاء:** `422` فلتر غير صالح؛ `401`/`403`.

---

### `GET /admin/wallet/deposits/{deposit_id}`

**الهدف:** تفاصيل إيداع مُرسل وحقول الإيصال/المراجعة.  
**الصلاحية:** `payments:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000050",
  "method": "cash",
  "purpose": "wallet_deposit",
  "amount_minor": 10000,
  "currency": "LYD",
  "fulfillment_status": "pending_approval",
  "payment_status": "pending_approval",
  "user_id": "00000000-0000-4000-8000-000000000011",
  "created_at": "2026-12-17T10:00:00Z"
}
```

**أخطاء:** `404` الإيداع غير موجود أو غير مُرسل.

---

### `POST /admin/wallet/deposits/{deposit_id}/approve`

**الهدف:** تأكيد استلام النقد وشحن المحفظة.  
**الصلاحية:** `payments:manage`

**Request**

```json
{
  "note": "Received at office"
}
```

أو `{}`.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000050",
  "fulfillment_status": "fulfilled",
  "payment_status": "complete",
  "receipt_reference": "CASH-123"
}
```

الاستجابة الكاملة تتضمن أيضاً حقول الإيداع والإيصال.

**أخطاء:** `404` الإيداع غير موجود؛ `409` حالة خاطئة؛ `422` ملاحظة غير صالحة.

---

### `POST /admin/wallet/deposits/{deposit_id}/reject`

**الهدف:** رفض إيداع نقدي. المحفظة تبقى غير مشحونة.  
**الصلاحية:** `payments:manage`

**Request**

```json
{
  "reason": "Cash not received"
}
```

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000050",
  "fulfillment_status": "rejected",
  "payment_status": "rejected",
  "review_note": "Cash not received"
}
```

**أخطاء:** `404` غير موجود؛ `409` حالة خاطئة؛ `422` سبب ناقص أو غير صالح.

---

### `GET /admin/payments/cash`

**الهدف:** طابور نقدي موحّد لإيداع المحفظة ودفع الطلب.  
**الصلاحية:** `payments:manage`

**Request — Query:** `page`، `size`، واختياري: `purpose`، `status`.  
مثال: `?page=1&size=50&purpose=order_payment&status=pending_approval`

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000060",
      "order_id": "00000000-0000-4000-8000-000000000040",
      "method": "cash",
      "purpose": "order_payment",
      "amount_minor": 10000,
      "currency": "LYD",
      "payment_reference": "CASH-123",
      "payment_status": "pending_approval",
      "fulfillment_status": "pending_approval",
      "user_id": "00000000-0000-4000-8000-000000000011"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50,
  "pages": 1
}
```

**أخطاء:** `422` فلتر غير صالح؛ `401`/`403`.

---

### `GET /admin/payments/cash-orders/{payment_id}`

**الهدف:** تفاصيل دفع طلب نقدي.  
**الصلاحية:** `payments:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000060",
  "order_id": "00000000-0000-4000-8000-000000000040",
  "method": "cash",
  "purpose": "order_payment",
  "amount_minor": 10000,
  "currency": "LYD",
  "payment_reference": "CASH-123",
  "payment_status": "pending_approval",
  "fulfillment_status": "pending_approval",
  "user_id": "00000000-0000-4000-8000-000000000011"
}
```

**أخطاء:** `404` غير موجود أو الغرض غير مطابق.

---

### `POST /admin/payments/cash-orders/{payment_id}/approve`

**الهدف:** تأكيد استلام نقد طلب.  
**الصلاحية:** `payments:manage`

**Request**

```json
{
  "note": "Cash received"
}
```

أو `{}`.

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000060",
  "payment_status": "complete",
  "fulfillment_status": "fulfilled",
  "receipt_reference": "CASH-123"
}
```

**أخطاء:** `404` غير موجود؛ `409` حالة خاطئة؛ `422` ملاحظة غير صالحة.

---

### `POST /admin/payments/cash-orders/{payment_id}/reject`

**الهدف:** رفض طلب غير مدفوع نقداً.  
**الصلاحية:** `payments:manage`

**Request**

```json
{
  "reason": "Cash not received"
}
```

**Response**

```json
{
  "id": "00000000-0000-4000-8000-000000000060",
  "payment_status": "rejected",
  "fulfillment_status": "rejected"
}
```

**أخطاء:** `404` غير موجود؛ `409` حالة خاطئة؛ `422` سبب غير صالح.

---

## 10. T-Lync reconciliation

التسوية تقارن الإيصالات المخزّنة وأدلة شحن المحفظة وتنتج تقريراً ثابتاً. لا تعدّل الأرصدة ولا تصدر استرداداً.

### `POST /admin/payments/reconciliation/tlync`

**الهدف:** إنشاء تقرير تسوية لفترة زمنية.  
**الصلاحية:** `payments:manage`  
**Header:** `Idempotency-Key`

**Request**

```json
{
  "start": "2026-12-16T00:00:00Z",
  "end": "2026-12-17T00:00:00Z"
}
```

النافذة يجب أن تكون مغلقة، وبمنطقة زمنية، وبحد أقصى 31 يوماً.

**Response** `201`

```json
{
  "id": "00000000-0000-4000-8000-000000000070",
  "requested_by": "00000000-0000-4000-8000-000000000011",
  "created_at": "2026-12-17T10:00:00Z",
  "start": "2026-12-16T00:00:00Z",
  "end": "2026-12-17T00:00:00Z",
  "provider": "tlync",
  "coverage": "stored_receipts_for_payments_created_in_window",
  "provider_statement_complete": false,
  "snapshot_at": "2026-12-17T10:00:00Z",
  "completed_at": "2026-12-17T10:00:01Z",
  "status": "matched_known_payments",
  "payment_count": 1,
  "matched_count": 1,
  "finding_count": 0,
  "items": []
}
```

**أخطاء:** `409` إعادة المفتاح لنافذة مختلفة؛ `422` نافذة غير صالحة أو أكبر من 500 دفعة أو 5000 محاولة؛ `401`/`403`.

---

### `GET /admin/payments/reconciliation/tlync`

**الهدف:** قائمة ملخصات تقارير التسوية.  
**الصلاحية:** `payments:manage`

**Request — Query:** `page`، و`size` من 1 إلى 100. الافتراضي في المثال `size=20`.

**Response**

```json
{
  "items": [
    {
      "id": "00000000-0000-4000-8000-000000000070",
      "requested_by": "00000000-0000-4000-8000-000000000011",
      "created_at": "2026-12-17T10:00:00Z",
      "start": "2026-12-16T00:00:00Z",
      "end": "2026-12-17T00:00:00Z",
      "provider": "tlync",
      "coverage": "stored_receipts_for_payments_created_in_window",
      "provider_statement_complete": false,
      "snapshot_at": "2026-12-17T10:00:00Z",
      "completed_at": "2026-12-17T10:00:01Z",
      "status": "matched_known_payments",
      "payment_count": 1,
      "matched_count": 1,
      "finding_count": 0
    }
  ],
  "total": 1,
  "page": 1,
  "size": 20,
  "pages": 1
}
```

**أخطاء:** `422` ترقيم غير صالح؛ `401`/`403`.

---

### `GET /admin/payments/reconciliation/tlync/{rec_id}`

**الهدف:** قراءة التقرير الكامل ونتائج كل دفعة.  
**الصلاحية:** `payments:manage`

**Request:** لا يوجد جسم.

**Response**

```json
{
  "items": [
    {
      "payment_id": "00000000-0000-4000-8000-000000000041",
      "user_id": "00000000-0000-4000-8000-000000000011",
      "purpose": "order_payment",
      "amount_minor": 10000,
      "currency": "LYD",
      "fulfillment_status": "fulfilled",
      "result": "matched",
      "findings": [],
      "receipts": [],
      "wallet_evidence": null
    }
  ]
}
```

الاستجابة الكاملة تتضمن أيضاً حقول ملخص التقرير.

**أخطاء:** `404` التقرير غير موجود؛ `401`/`403`.
