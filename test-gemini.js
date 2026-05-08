const apiKey = 'AIzaSyAtgZ1RWt0ih9FGeQpBCTUd34p8OyRDKhE';
fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    systemInstruction: {
      parts: [{ text: `You are Herlyy AI, a warm, supportive, and knowledgeable PCOS wellness companion.` }]
    },
    contents: [{ role: 'user', parts: [{ text: "Hello" }] }]
  })
}).then(res => res.json()).then(data => console.log(JSON.stringify(data))).catch(console.error);
