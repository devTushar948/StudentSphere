const API_BASE_URL = "/api/follows";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

export const sendFollowRequest = async (targetUserId) => {
  const response = await fetch(`${API_BASE_URL}/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ targetUserId }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to send follow request");
  }

  return data;
};

export const respondFollowRequest = async (requestId, action) => {
  const response = await fetch(`${API_BASE_URL}/respond`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ requestId, action }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to respond to follow request");
  }

  return data;
};

export const getFollowStatus = async (targetUserId) => {
  const response = await fetch(`${API_BASE_URL}/status/${targetUserId}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch follow status");
  }

  return data;
};

export const getMutualConnections = async (search = "") => {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const response = await fetch(`${API_BASE_URL}/mutual-connections${query}`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to fetch mutual connections");
  }

  return data;
};