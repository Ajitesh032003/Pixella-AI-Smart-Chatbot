document.addEventListener('DOMContentLoaded', () => {

    // --- Authentication Check ---
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // --- DOM Element Selection ---
    const promptInput = document.querySelector("#prompt");
    const submitBtn = document.querySelector("#submit-btn");
    const chatContainer = document.querySelector(".chat-container");
    const imageBtn = document.querySelector("#image-btn");
    const imageInput = document.querySelector("#image-input");
    const imagePreview = document.querySelector("#image-preview");
    const logoutBtn = document.querySelector("#logout-btn");
    const usernameDisplay = document.querySelector("#username-display");

    // --- API Configuration ---
    const API_KEY = "AIzaSyCcio1fkf2qE0GIvtpzCZqBhVZnyFoGtvs";
    const Api_Url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

    let user = {
        message: "",
        file: null
    };

    // --- Initial Setup ---
    usernameDisplay.textContent = localStorage.getItem('username') || "User";
    promptInput.addEventListener("input", autoResizeTextarea);
    promptInput.addEventListener("keydown", handleKeyDown);
    submitBtn.addEventListener("click", handleChatSubmission);
    imageBtn.addEventListener("click", () => imageInput.click());
    imageInput.addEventListener("change", handleImageUpload);
    logoutBtn.addEventListener("click", handleLogout);

    // --- Core Functions ---

    function handleChatSubmission() {
        const userMessage = promptInput.value.trim();

        if (!userMessage && !user.file) return;

        user.message = userMessage || "";

        appendMessage('user', user.message, user.file);

        promptInput.value = "";
        autoResizeTextarea();
        resetImageUpload();

        const aiChatBox = appendMessage('ai', null);

        setTimeout(() => generateResponse(aiChatBox), 600);
    }

    async function generateResponse(aiChatBox) {
        const textContainer = aiChatBox.querySelector(".chat-area");

        const contentParts = [];
        if (user.message) contentParts.push({ text: user.message });

        if (user.file) {
            contentParts.push({
                inline_data: {
                    mime_type: user.file.mime_type,
                    data: user.file.data
                }
            });
        }

        try {
            const response = await fetch(Api_Url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: contentParts }]
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            const reply =
                data?.candidates?.[0]?.content?.parts?.[0]?.text;

            textContainer.innerHTML = reply
                ? reply
                    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                    .replace(/\*(.*?)\*/g, "<em>$1</em>")
                    .replace(/\n/g, "<br>")
                : "⚠️ No response from AI.";

        } catch (error) {
            console.error(error);
            textContainer.textContent =
                "❌ Error occurred. Check API key or network.";
        } finally {
            scrollToBottom();
            user.message = "";
            user.file = null;
        }
    }

    // --- Helper Functions ---

    function appendMessage(sender, message, file = null) {
        const isUser = sender === "user";
        const chatBox = document.createElement("div");

        chatBox.className = `chat-box ${isUser ? "user-chat-box" : "ai-chat-box"}`;

        let imageHTML = file
            ? `<img src="data:${file.mime_type};base64,${file.data}" class="uploaded-image">`
            : "";

        let messageHTML = message
            ? `<p>${message}</p>`
            : isUser
                ? ""
                : `<div class="typing-indicator"><span></span><span></span><span></span></div>`;

        chatBox.innerHTML = `
            <img src="${isUser ? 'user.png' : 'ai.png'}" class="chat-avatar">
            <div class="chat-area ${isUser ? "user-chat-area" : "ai-chat-area"}">
                ${messageHTML}
                ${imageHTML}
            </div>
        `;

        chatContainer.appendChild(chatBox);
        scrollToBottom();
        return chatBox;
    }

    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return resetImageUpload();

        const reader = new FileReader();
        reader.onload = (e) => {
            user.file = {
                mime_type: file.type,
                data: e.target.result.split(",")[1]
            };
            imagePreview.src = e.target.result;
            imagePreview.style.display = "block";
        };
        reader.readAsDataURL(file);
    }

    function resetImageUpload() {
        imageInput.value = "";
        imagePreview.style.display = "none";
        imagePreview.src = "";
        user.file = null;
    }

    function handleKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleChatSubmission();
        }
    }

    function handleLogout() {
        localStorage.clear();
        window.location.href = "login.html";
    }

    function autoResizeTextarea() {
        promptInput.style.height = "auto";
        promptInput.style.height = promptInput.scrollHeight + "px";
    }

    function scrollToBottom() {
        chatContainer.scrollTo({
            top: chatContainer.scrollHeight,
            behavior: "smooth"
        });
    }
});
