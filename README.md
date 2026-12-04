# НомСолио — сурах бичиг солилцох платформ

СЭЗИС-ийн оюутнууд хуучин сурах бичгээ хооронд нь зарах, солилцох веб апп.
ISM432 Agile/Scrum хөгжүүлэлт — Бие даалт №2, Increment А зам.

**Баг:** Э.Хишигсайхан (Product Owner), А.Өлзийзул (Scrum Master), Г.Од-Эрдэнэ (Developer)

## Ажиллуулах

```bash
npm install
cp .env.example .env   # Supabase-ийн URL, anon key-г бөглөнө (хоосон бол демо горим)
npm run dev            # http://localhost:5173
npm test               # автомат тест
```

Supabase ашиглах бол `supabase/schema.sql`-ийг Supabase → SQL Editor дээр ажиллуулна.

## Технологи
React 19 + Vite, React Router, Supabase (нэвтрэлт, Postgres, зураг), Vercel (байршуулалт), GitHub Actions (CI).

## Ажлын урсгал
1. Trello дээрх task бүрт тусдаа branch: `us-03/listing-form`
2. Pull request нээж, загварын DoD шалгах хуудсыг бөглөнө
3. Өөр нэг гишүүн review хийж merge хийнэ

## AI ашиглалт
Кодын ихэнх хэсгийг Claude (Anthropic) AI туслахын тусламжтай бичиж, багийн гишүүд PR-ээр шалгаж нэгтгэсэн.
Дэлгэрэнгүйг эцсийн тайлангийн хавсралтаас үзнэ үү.
