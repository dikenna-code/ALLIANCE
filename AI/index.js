const API_KEY = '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'; 
const chatMessages = document.getElementById('chat-messages');
const chatWindow = document.getElementById('chat-window');
const input = document.getElementById('AI-MESSAGE');
const btn = document.getElementById('button');

// Fallback models if one is busy or blank
const MODELS = [
    "meta-llama/llama-3.1-8b-instruct:free",
    "google/gemma-2-9b-it:free",
    "mistralai/mistral-7b-instruct:free",
    "deepseek/deepseek-chat:free"
];

let history = JSON.parse(localStorage.getItem('alliance_chat')) || [];
history.forEach(m => addMessageToUI(m.text, m.type));
scrollToBottom();

async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    addMessageToUI(text, 'user-msg');
    saveToStorage(text, 'user-msg');
    input.value = "";
    scrollToBottom();

    const id = "ai-" + Date.now();
    addMessageToUI("Alliance is thinking...", 'ai-msg', id);
    const bubble = document.getElementById(id);

    // Try each model until one gives a real (non-blank) answer
    for (let model of MODELS) {
        try {
            const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
                body: JSON.stringify({ "model": model, "messages": [{ "role": "user", "content": text }] })
            });

            const data = await res.json();
            const content = data.choices?.[0]?.message?.content;

            // If we have real text, stop and show it
            if (content && content.trim().length > 0) {
                bubble.innerText = content;
                saveToStorage(content, 'ai-msg');
                scrollToBottom();
                return;
            }
        } catch (err) { console.warn(model + " failed."); }
    }

    bubble.innerText = "All servers are busy. Please try again in a minute!";
}

function addMessageToUI(text, type, id = null) {
    const div = document.createElement('div');
    div.className = `message ${type}`;
    if (id) div.id = id;
    div.innerText = text;
    chatMessages.appendChild(div);
}

function saveToStorage(text, type) {
    history.push({ text, type });
    localStorage.setItem('alliance_chat', JSON.stringify(history));
}

function scrollToBottom() { chatWindow.scrollTop = chatWindow.scrollHeight; }

btn.addEventListener('click', sendMessage);
input.addEventListener('keydown', (e) => { if(e.key === 'Enter') sendMessage(); });