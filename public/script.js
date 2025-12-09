document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  // We'll keep the conversation history in this array.
  const conversation = [];

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) {
      return;
    }

    // Add user message to conversation history and display it
    addMessageToChatbox('user', userMessage);
    conversation.push({ role: 'user', text: userMessage });
    userInput.value = '';

    // Create a temporary "Thinking..." message
    const thinkingMessageElement = addMessageToChatbox('bot', 'Thinking...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Send the whole conversation
        body: JSON.stringify({ conversation }),
      });

      if (!res.ok) {
        throw new Error('Failed to get response from server.');
      }

      const data = await res.json();
      const botMessage = data.response;

      if (botMessage) {
        // Update the "Thinking..." message with the actual response
        thinkingMessageElement.innerHTML = formatBotMessage(botMessage);
        // Add AI response to conversation history
        conversation.push({ role: 'model', text: botMessage });
      } else {
        thinkingMessageElement.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Chat API error:', error);
      thinkingMessageElement.textContent = error.message || 'Failed to get response from server.';
    } finally {
        // Scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
    }
  });

  /**
   * Adds a message to the chat box and returns the message element.
   * @param {'user' | 'bot'} sender - The sender of the message.
   * @param {string} message - The message content.
   * @returns {HTMLElement} The created message element.
   */
  function addMessageToChatbox(sender, message) {
    const messageWrapper = document.createElement('div');
    messageWrapper.classList.add('message-wrapper');

    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);
    messageElement.textContent = message;
    messageWrapper.appendChild(messageElement);
    chatBox.appendChild(messageWrapper);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  }

  /**
   * Formats the bot's message, converting markdown-like syntax to HTML.
   * @param {string} message - The raw message string from the bot.
   * @returns {string} The message formatted as an HTML string.
   */
  function formatBotMessage(message) {
    // Convert **bold** text to <strong>bold</strong>
    let formattedMessage = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Convert newline characters to <br> tags
    formattedMessage = formattedMessage.replace(/\n/g, '<br>');
    return formattedMessage;
  }
});
