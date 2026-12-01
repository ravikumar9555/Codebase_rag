import { useEffect, useState } from 'react';
const KEY = 'codebase-ai-history-v2';
function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}
export function useChatHistory() {
  const [items, setItems] = useState(readHistory);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);
  function create(repoId) {
    const chat = {
      id: crypto.randomUUID(),
      title: 'New chat',
      repoId,
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    setItems((old) => [chat, ...old]);
    return chat;
  }
  function update(id, updater) {
    setItems((old) =>
      old
        .map((chat) => (chat.id === id ? updater(chat) : chat))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    );
  }
  function add(id, message) {
    update(id, (chat) => {
      const messages = [...chat.messages, message];
      const first = messages.find((item) => item.role === 'user');
      return {
        ...chat,
        messages,
        title:
          chat.title === 'New chat' && first
            ? first.content.slice(0, 42)
            : chat.title,
        updatedAt: new Date().toISOString(),
      };
    });
  }
  function patch(id, messageId, changes) {
    update(id, (chat) => ({
      ...chat,
      messages: chat.messages.map((message) =>
        message.id === messageId ? { ...message, ...changes } : message
      ),
    }));
  }
  return {
    items,
    create,
    add,
    patch,
    remove: (id) => setItems((old) => old.filter((chat) => chat.id !== id)),
  };
}
