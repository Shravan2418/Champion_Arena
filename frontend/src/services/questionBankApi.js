import { API_BASE_URL } from "./apiConfig";

export async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    const details = payload?.errors?.map((item) => item.message).join(". ");
    throw new Error(details || payload?.message || `Request failed with HTTP ${response.status}.`);
  }
  return payload;
}

export const fetchSubjects = async () => (await request("/subjects")).data;
export const createSubject = (name) => request("/subjects", { method: "POST", body: { name } });
export const fetchTopics = async (subjectId) => {
  const { data } = await request(`/subjects/${subjectId}/topics`);
  return Array.isArray(data) ? data : data.topics;
};
export const createTopic = (subjectId, name) =>
  request(`/subjects/${subjectId}/topics`, { method: "POST", body: { name } });

export function fetchQuestions(filters = {}) {
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value !== "" && value != null),
  );
  return request(`/questions?${query}`);
}
export const fetchQuestion = async (id) => (await request(`/questions/${id}`)).data;
export const saveQuestion = (id, body) =>
  request(id ? `/questions/${id}` : "/questions", { method: id ? "PUT" : "POST", body });
export const archiveQuestion = (id) => request(`/questions/${id}`, { method: "DELETE" });
