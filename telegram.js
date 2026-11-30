export async function onRequestPost({ request, env }) {
  try {
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return json({ ok: false, error: 'Сайт ще не налаштовано. Спробуй пізніше.' }, 500);
    }

    const origin = request.headers.get('Origin');
    if (env.SITE_ORIGIN && origin && origin !== env.SITE_ORIGIN) {
      return json({ ok: false, error: 'Неправильне джерело запиту.' }, 403);
    }

    const data = await request.json();
    const allowedDays = ['Вівторок', 'Середа', 'Четвер', "П'ятниця"];
    const allowedTimes = ['15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
    const day = String(data.day || '');
    const time = String(data.time || '');
    const wishes = String(data.wishes || '').trim();

    if (!allowedDays.includes(day) || !allowedTimes.includes(time) || !wishes || wishes.length > 800) {
      return json({ ok: false, error: 'Перевір день, час і побажання та спробуй ще раз.' }, 400);
    }

    const message = `💌 Вона відповіла на запрошення!\n\n📅 День: ${day}\n🕒 Час: ${time}\n✨ Побажання:\n${wishes}`;
    const telegramResponse = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
    });
    const telegramResult = await telegramResponse.json();
    if (!telegramResponse.ok || !telegramResult.ok) {
      return json({ ok: false, error: 'Telegram не прийняв повідомлення. Перевір налаштування бота.' }, 502);
    }
    return json({ ok: true });
  } catch (error) {
    return json({ ok: false, error: 'Сталася помилка. Спробуй ще раз.' }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}
