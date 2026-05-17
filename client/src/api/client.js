const API_URL = "";

// Univerzalni helper - posle pozadavek, vrati JSON, pri chybe hodi vyjimku.
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `HTTP ${response.status}`);
  }
  return response.json();
}

// === CATEGORY ===
export async function listCategories() {
  const data = await request("/category/list");
  return data.itemList;
}

// === SLEEP RECORD ===
export async function listSleepRecords(categoryId) {
  const query = categoryId ? `?categoryId=${categoryId}` : "";
  const data = await request(`/sleepRecord/list${query}`);
  return data.itemList;
}

export function getSleepRecord(id) {
  return request(`/sleepRecord/get?id=${id}`);
}

export function createSleepRecord(record) {
  return request("/sleepRecord/create", {
    method: "POST",
    body: JSON.stringify(record),
  });
}

export function updateSleepRecord(record) {
  return request("/sleepRecord/update", {
    method: "POST",
    body: JSON.stringify(record),
  });
}

export function deleteSleepRecord(id) {
  return request("/sleepRecord/delete", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
}
