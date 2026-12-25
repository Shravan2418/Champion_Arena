const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // An empty response is handled by the status check below.
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with HTTP ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  if (payload?.success === false) {
    throw new Error(payload.message || "The server could not complete the request.");
  }

  return payload;
}

export async function fetchAdminStudents(
  { page = 1, limit = 5, search = "", status = "all" } = {},
  { signal } = {}
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
  });
  if (search.trim()) query.set("search", search.trim());

  const payload = await request(`/api/admin/students?${query.toString()}`, { signal });
  return {
    items: Array.isArray(payload?.data) ? payload.data : [],
    pagination: payload?.pagination || {
      page,
      limit,
      total: 0,
      totalPages: 1,
    },
  };
}

export async function fetchAdminStudent(studentId) {
  const payload = await request(`/api/admin/students/${encodeURIComponent(studentId)}`);
  return payload?.data;
}

export async function updateAdminStudentStatus(studentId, isActive) {
  const payload = await request(
    `/api/admin/students/${encodeURIComponent(studentId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }
  );
  return payload?.data;
}
