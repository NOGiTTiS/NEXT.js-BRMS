// src/lib/telegram.ts

export async function sendTelegramNotification(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!token || !chatId) {
    console.warn("⚠️ Telegram config is missing.")
    return
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`
  
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML' // ให้รองรับตัวหนา ตัวเอียง
      })
    })
  } catch (error) {
    console.error("Failed to send Telegram message:", error)
  }
}