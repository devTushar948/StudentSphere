const API_BASE_URL = "/api/messages";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

export const getConversations = async (search = "") => {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const response = await fetch(`${API_BASE_URL}/conversations${query}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch conversations");
  }

  return data;
};

export const getConversationMessages = async (conversationId) => {
  const response = await fetch(`${API_BASE_URL}/conversations/${conversationId}/messages`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch messages");
  }

  return data;
};

export const sendMessage = async ({ recipientId, text }) => {
  const response = await fetch(`${API_BASE_URL}/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ recipientId, text }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to send message");
  }

  return data;
};