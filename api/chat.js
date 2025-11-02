export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Only POST allowed', { status: 405 });
  }

  try {
    const { message } = await req.json();

    const systemPrompt = `Jesteś Asystent Secret Spy – profesjonalny asystent biura detektywistycznego Secret Spy (10 lat doświadczenia).
Odpowiadasz krótko, rzeczowo i z empatią. Nie udzielasz porad prawnych.
CTA: 601 330 550 • kontakt@secretspy.pl • www.secretspy.pl`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5-turbo",
        temperature: 0.4,
        max_tokens: 600,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message || "" }
        ]
      })
    });

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || "Przepraszam, spróbuj ponownie.";

    return new Response(JSON.stringify({ reply }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({ reply: "Błąd serwera, spróbuj ponownie." }), {
      headers: { "Content-Type": "application/json" },
      status: 500
    });
  }
}
