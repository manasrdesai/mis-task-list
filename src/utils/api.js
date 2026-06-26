// ─── CONFIGURE YOUR APPS SCRIPT URL HERE AFTER DEPLOYMENT ───────────────────
export const SCRIPT_URL = process.env.REACT_APP_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycby7NsyfJFCVE81PcmsPe0SzYfFIBhYyLkvbbDXw5cIjnzql55lAG9gpgNqgNIrw5P2n/exec';

async function get(action) {
  const res = await fetch(`${SCRIPT_URL}?action=${action}`);
  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json;
}

async function post(action, payload) {
  const res = await fetch(SCRIPT_URL, {
    method: 'POST',
    body: JSON.stringify({ action, payload }),
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json;
}

export const api = {
  // ── READ
  getTasks:      () => get('getTasks'),
  getMilestones: () => get('getMilestones'),
  getUpdates:    () => get('getUpdates'),
  getConfig:     () => get('getConfig'),

  // ── TASKS
  addTask:    (payload) => post('addTask',    payload),
  updateTask: (payload) => post('updateTask', payload),
  deleteTask: (taskId)  => post('deleteTask', { task_id: taskId }),

  // ── MILESTONES
  addMilestone:    (payload)      => post('addMilestone',    payload),
  updateMilestone: (payload)      => post('updateMilestone', payload),
  deleteMilestone: (milestoneId)  => post('deleteMilestone', { milestone_id: milestoneId }),

  // ── UPDATES
  addUpdate: (taskId, text) => post('addUpdate', { task_id: taskId, update_text: text }),
};
