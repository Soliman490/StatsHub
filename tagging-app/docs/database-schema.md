# Yero Stats — Database Schema

**آخر تحديث:** يوليو 2026
**الحالة:** نهائية — جاهزة لبناء الـ API

---

## ملاحظات تنفيذية عامة (Implementation Notes)

1. **`success`** ممكن يكون `true | false | null`. القيمة `null` إجبارية للأحداث اللي معندهاش مفهوم نجاح/فشل أصلاً (`Card`, `Corner`, `HalfMarker`, `Substitution`, `GoalKick`, `ThrowIn`, `FreeKick`, `Offside`). لازم يتوثق كده في الـ API validation من أول Endpoint (مش `required: true` جامد).

2. **`chainId`** فريد **داخل نفس الماتش بس** (كل ماتش بيبدأ ترقيمه من 1 من جديد)، مش فريد عالميًا عبر كل الماتشات.

3. **`sequence`** رقم متتالي إجباري لكل حدث داخل الماتش، بيبدأ من 1 وبيتزوّد أوتوماتيك — هو المرجع الحاسم للترتيب الزمني الدقيق (أدق من `videoTime` في حالة التعادل، زي أحداث الـ Auto-Receive).

4. **الـ Indexes** (تتنفذ فعليًا بعد تجميع أول بيانات حقيقية، لكن مخطط لها من الآن):

```javascript
db.events.createIndex({ matchId: 1, sequence: 1 })
db.events.createIndex({ playerId: 1, eventType: 1 })
db.events.createIndex({ matchId: 1, teamId: 1 })
db.matches.createIndex({ competitionId: 1, seasonId: 1 })
db.matchsquads.createIndex({ matchId: 1, teamId: 1 })
db.matchsquads.createIndex({ matchId: 1, playerId: 1 }, { unique: true })
```

5. **بيانات مشتقة (Derived) — متتخزنش في MongoDB خالص**، بتتحسب وقت الحاجة بسكريبت تحليل منفصل (Python) من `Events`:
   - `Possessions`
   - `endLocation` لكل حدث حركة (Pass/Cross/LongPass...) — من `location` الحدث التالي لنفس الفريق
   - `Chains` الكاملة وأي تحليلات متقدمة (xG, Progressive Passes...)

6. **مصدر الحقيقة الوحيد للتبديلات هو `Events`** (`eventType: "Substitution"`)؛ حقول `MatchSquads.minuteIn` / `minuteOut` مشتقة تلقائيًا منها بعد الماتش، مش بتتكتب يدوي.

7. **الانتقالات (`Transfers`)** مؤجلة لـ Phase 2. لحد ما تتضاف، `Players.primaryTeamId` هو المصدر الوحيد (ثابت، غير تاريخي).

---

## 1. Competitions

```json
{
  "_id": "ObjectId",
  "name": "Egyptian Premier League",
  "countryCode": "EG",
  "type": "League",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 2. Seasons

```json
{
  "_id": "ObjectId",
  "competitionId": "ObjectId",
  "label": "2026/2027",
  "startDate": "ISODate",
  "endDate": "ISODate",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 3. Teams

```json
{
  "_id": "ObjectId",
  "name": "Al Ahly",
  "shortName": "AHL",
  "type": "club",
  "countryCode": "EG",
  "logoUrl": "",
  "isActive": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 4. Players

```json
{
  "_id": "ObjectId",
  "name": "Mohamed Salah",
  "birthDate": "ISODate",
  "nationality": "EG",
  "preferredFoot": "Left",
  "primaryPosition": "RW",
  "secondaryPositions": ["ST"],
  "height": 175,
  "weight": 71,
  "primaryTeamId": "ObjectId",
  "imageUrl": "",
  "isActive": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 5. Stadiums

```json
{
  "_id": "ObjectId",
  "name": "Cairo International Stadium",
  "city": "Cairo",
  "countryCode": "EG",
  "capacity": 75000,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 6. Referees

```json
{
  "_id": "ObjectId",
  "name": "Ahmed El-Ghandour",
  "nationality": "EG",
  "isActive": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 7. Managers

```json
{
  "_id": "ObjectId",
  "name": "Pep Guardiola",
  "nationality": "ES",
  "isActive": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 8. Matches

```json
{
  "_id": "ObjectId",
  "seasonId": "ObjectId",
  "competitionId": "ObjectId",
  "matchday": 15,
  "date": "ISODate",
  "stadiumId": "ObjectId",
  "homeTeamId": "ObjectId",
  "awayTeamId": "ObjectId",
  "refereeId": "ObjectId",
  "status": "scheduled | in_progress | completed",
  "score": {
    "home": 2,
    "away": 1
  },
  "homeLineup": {
    "formation": "4-3-3",
    "managerId": "ObjectId"
  },
  "awayLineup": {
    "formation": "4-2-3-1",
    "managerId": "ObjectId"
  },
  "taggedBy": "ObjectId",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 9. MatchSquads

كل لاعب شارك في المباراة (لكلا الفريقين).

```json
{
  "_id": "ObjectId",
  "matchId": "ObjectId",
  "teamId": "ObjectId",
  "playerId": "ObjectId",
  "shirtNumber": 11,
  "position": "RW",
  "isStarting": true,
  "minuteIn": 0,
  "minuteOut": 90,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 10. Events

أهم Collection في النظام — كل حدث متسجل من برنامج التاجينج بيتخزن هنا.

```json
{
  "_id": "ObjectId",
  "matchId": "ObjectId",
  "teamId": "ObjectId | null",
  "playerId": "ObjectId | null",
  "eventType": "Pass | Receive | Shot | Tackle | Interception | Recovery | Dribble | Clearance | Foul | Card | Substitution | HalfMarker | BallLost | SideLine | Corner | GoalKick | ThrowIn | FreeKick | Penalty | Offside | OwnGoal",
  "success": true,
  "half": 1,
  "minute": 35,
  "second": 14,
  "videoTime": 2114.23,
  "sequence": 142,
  "location": {
    "x": 55.2,
    "y": 31.7
  },
  "normalizedLocation": {
    "x": 55.2,
    "y": 68.3
  },
  "chainId": 18,
  "chainIndex": 5,
  "relatedEventId": "ObjectId | null",
  "attributes": {},
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

## 11. Users

```json
{
  "_id": "ObjectId",
  "name": "Ahmed",
  "email": "",
  "role": "Analyst",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

---

## خريطة العلاقات (Relationships)

```
Competitions ──< Seasons ──< Matches >── Stadiums
                                │  \
                          homeTeamId, awayTeamId (→ Teams)
                          refereeId (→ Referees)
                          homeLineup.managerId, awayLineup.managerId (→ Managers)
                                │
                          MatchSquads ──> Players ──> primaryTeamId (→ Teams)
                                │
                              Events ──> relatedEventId (→ Events)
```

---

## سجل القرارات (Decision Log)

| القرار | السبب |
|---|---|
| فصل `Competitions` عن `Seasons` | بطولة واحدة ليها مواسم كتير، تجنب تكرار بيانات البطولة الثابتة |
| `competitionId` مكرر عمدًا جوه `Matches` | Denormalization آمن — العلاقة ثابتة ومينفعش تتغير، بيسرّع الفلترة في MongoDB بدل `$lookup` متكرر |
| إزالة `Lineups` كـ Collection مستقلة | اندمجت جوه `Matches` (`homeLineup` / `awayLineup`) لأنها حقلين بس مالهمش داعي Collection منفصلة |
| `Possessions` بيانات مشتقة، مش متخزنة | بتتحسب بعد الماتش من `Events` بسكريبت تحليل منفصل، مش وقت التاجينج |
| `endLocation` اتشالت من `Events` | ممكن تتستنتج من `location` الحدث التالي لنفس الفريق، فمفيش داعي تتخزن كحقل ثابت |
| `Referees` و `Managers` كـ Collections مستقلة | بيانات مهمة للتحليل الإحصائي (تأثير الحكم/المدرب)، ومش نص عشوائي في `Matches` |
| `isActive` في Teams/Players/Referees/Managers | الحفاظ على السجلات القديمة بدل الحذف، مع إخفائهم من قوائم الإدخال الجديدة |
| `sequence` في `Events` | ضمان ترتيب زمني دقيق 100%، خصوصًا في حالة تعادل `videoTime` (زي أحداث الـ Auto-Receive) |
| `relatedEventId` في `Events` | ربط الأحداث المرتبطة منطقيًا (Key Pass، Auto-Receive، تبديل IN/OUT) بدون إعادة حساب العلاقة كل مرة |
| التبديل مصدره `Events` بس | تجنب تعارض البيانات بين مكانين؛ `MatchSquads.minuteIn/minuteOut` مشتقة تلقائيًا منه |
| تأجيل `Transfers` لـ Phase 2 | مش أولوية للـ MVP الحالي؛ `MatchSquads` بتحل المشكلة العملية لمعرفة مين لعب مع مين ومتى |
| `success` يقبل `null` | بعض الأحداث (Card, Corner, HalfMarker...) مفيهاش مفهوم نجاح/فشل أصلاً |

---

## الخطوات التالية

1. بناء REST API (Node.js/Express) فوق الـ Schema دي — الـ endpoints الأساسية: Teams, Players, Matches, Events
2. تعديل برنامج التاجينج (C#) عشان:
   - يسحب التشكيلة من الـ API بدل البيانات الوهمية (`button1_Click`)
   - يبعت الأحداث المسجلة للـ API بدل ما تفضل في الـ `ListBox` بس
   - يفصل `eventType` عن `success` بدل دمجهم في نص واحد
   - يحتفظ بالإحداثية الخام (`location`) منفصلة عن الموحّدة (`normalizedLocation`) بدل ما يستبدل واحدة بالتانية
3. بناء سكريبت تحليل (Python) لحساب البيانات المشتقة: `Possessions`, `endLocation`, `Chains` الكاملة
4. بناء الويب سايت فوق نفس الـ API
