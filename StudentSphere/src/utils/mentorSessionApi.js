const API_BASE_URL = "http://localhost:5000/api/mentor-sessions";
const UPLOAD_API_BASE_URL = "/api/uploads";

export const uploadSessionAttachment = async (file) => {
  try {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("attachment", file);

    const headers = token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};

    const response = await fetch(`${UPLOAD_API_BASE_URL}/session-attachment`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = "Failed to upload attachment";
      try {
        const errorData = await response.json();
        errorMessage = errorData?.error || errorData?.message || errorMessage;
      } catch {
        // Keep default message if response is not JSON.
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Error uploading attachment:", error);
    throw error;
  }
};

export const getMentorAvailability = async (mentorId, year, month) => {
  try {
    const response = await fetch(`${API_BASE_URL}/availability?mentorId=${mentorId}&year=${year}&month=${month}`);
    if (!response.ok) throw new Error("Failed to fetch availability");
    return await response.json();
  } catch (error) {
    console.error("Error fetching mentor availability:", error);
    throw error;
  }
};

export const bookMentorSession = async (sessionData) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/book`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(sessionData),
    });

    if (!response.ok) throw new Error("Failed to book session");
    return await response.json();
  } catch (error) {
    console.error("Error booking session:", error);
    throw error;
  }
};

export const getSessionDetails = async (sessionId) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/details/${sessionId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch session details");
    return await response.json();
  } catch (error) {
    console.error("Error fetching session details:", error);
    throw error;
  }
};

export const getStudentSessions = async (page = 1, limit = 10) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/student-sessions?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch student sessions");
    return await response.json();
  } catch (error) {
    console.error("Error fetching student sessions:", error);
    throw error;
  }
};

export const getMentorSessions = async (page = 1, limit = 10, status = "all") => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/mentor-sessions?page=${page}&limit=${limit}&status=${status}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch mentor sessions");
    return await response.json();
  } catch (error) {
    console.error("Error fetching mentor sessions:", error);
    throw error;
  }
};

export const cancelSession = async (sessionId) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/${sessionId}/cancel`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to cancel session");
    return await response.json();
  } catch (error) {
    console.error("Error cancelling session:", error);
    throw error;
  }
};

export const updateSessionStatus = async (sessionId, status) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/${sessionId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) throw new Error("Failed to update session status");
    return await response.json();
  } catch (error) {
    console.error("Error updating session status:", error);
    throw error;
  }
};

export const getSuccessfulSessionCount = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/successful-count`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch successful session count");
    return await response.json();
  } catch (error) {
    console.error("Error fetching successful session count:", error);
    throw error;
  }
};
