const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export async function fetchAdminDashboard(
  { range = "last_6_months" } = {},
  { signal } = {}
) {
  const query = new URLSearchParams({ range });
  const response = await fetch(
    `${API_BASE_URL}/api/admin/dashboard?${query.toString()}`,
    {
      method: "GET",
      credentials: "include",
      signal,
      headers: { Accept: "application/json" },
    }
  );

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // The response status below provides the user-facing error.
  }

  if (!response.ok || payload?.success === false) {
    const error = new Error(
      payload?.message || `Dashboard request failed (HTTP ${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  if (!payload?.data || typeof payload.data !== "object") {
    throw new Error("The dashboard API returned an invalid response.");
  }

  return payload.data;
}
