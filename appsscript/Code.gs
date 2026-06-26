// MIS Task List - Apps Script Backend
// Paste this entire file into Google Apps Script and deploy as Web App

const SHEET_ID = '1oMy4EsYRPD5Uc99dNjQOeqYupiUf0IbX75SsD39FZ_w';

function doGet(e) {
  const action = e.parameter.action;
  let result;
  try {
    switch(action) {
      case 'getTasks':       result = getTasks(); break;
      case 'getMilestones':  result = getMilestones(); break;
      case 'getUpdates':     result = getUpdates(); break;
      case 'getConfig':      result = getConfig(); break;
      default: result = { error: 'Unknown action' };
    }
  } catch(err) {
    result = { error: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const action = data.action;
  let result;
  try {
    switch(action) {
      case 'addTask':           result = addTask(data.payload); break;
      case 'updateTask':        result = updateTask(data.payload); break;
      case 'addMilestone':      result = addMilestone(data.payload); break;
      case 'updateMilestone':   result = updateMilestone(data.payload); break;
      case 'addUpdate':         result = addUpdate(data.payload); break;
      case 'deleteTask':        result = deleteTask(data.payload); break;
      case 'deleteMilestone':   result = deleteMilestone(data.payload); break;
      default: result = { error: 'Unknown action' };
    }
  } catch(err) {
    result = { error: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─── HELPERS ───────────────────────────────────────────────────────────────

function getSheet(name) {
  return SpreadsheetApp.openById(SHEET_ID).getSheetByName(name);
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map(h => h.toString().trim());
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      if (val instanceof Date) val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      obj[h] = val === undefined ? '' : val;
    });
    return obj;
  }).filter(r => r[headers[0]] !== '');
}

function generateId(prefix, sheet) {
  const data = sheet.getDataRange().getValues();
  const num = data.length; // rows including header
  return prefix + String(num).padStart(3, '0');
}

// ─── GET FUNCTIONS ──────────────────────────────────────────────────────────

function getTasks() {
  return sheetToObjects(getSheet('Tasks'));
}

function getMilestones() {
  return sheetToObjects(getSheet('Milestones'));
}

function getUpdates() {
  return sheetToObjects(getSheet('Updates'));
}

function getConfig() {
  const sheet = getSheet('Config');
  const data = sheet.getDataRange().getValues();
  if (data.length < 1) return {};
  const headers = data[0].map(h => h.toString().trim());
  const config = {};
  headers.forEach((h, i) => {
    config[h] = data.slice(1).map(row => row[i]).filter(v => v !== '');
  });
  return config;
}

// ─── WRITE FUNCTIONS ────────────────────────────────────────────────────────

function addTask(p) {
  const sheet = getSheet('Tasks');
  const id = generateId('T', sheet);
  sheet.appendRow([
    id,
    p.task_name,
    p.department,
    p.category,
    p.priority,
    p.status || 'Active',
    p.assigned_by,
    p.start_date,
    p.tags || '',
    p.description || '',
    p.business_impact || ''
  ]);
  return { success: true, task_id: id };
}

function updateTask(p) {
  const sheet = getSheet('Tasks');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === p.task_id) {
      const row = i + 1;
      sheet.getRange(row, 2).setValue(p.task_name);
      sheet.getRange(row, 3).setValue(p.department);
      sheet.getRange(row, 4).setValue(p.category);
      sheet.getRange(row, 5).setValue(p.priority);
      sheet.getRange(row, 6).setValue(p.status);
      sheet.getRange(row, 7).setValue(p.assigned_by);
      sheet.getRange(row, 8).setValue(p.start_date);
      sheet.getRange(row, 9).setValue(p.tags || '');
      sheet.getRange(row, 10).setValue(p.description || '');
      sheet.getRange(row, 11).setValue(p.business_impact || '');
      return { success: true };
    }
  }
  return { error: 'Task not found' };
}

function addMilestone(p) {
  const sheet = getSheet('Milestones');
  const id = generateId('M', sheet);
  sheet.appendRow([
    id,
    p.task_id,
    p.milestone_name,
    p.priority || 'Medium',
    p.status || 'Pending',
    p.completed_date || '',
    p.notes || ''
  ]);
  return { success: true, milestone_id: id };
}

function updateMilestone(p) {
  const sheet = getSheet('Milestones');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === p.milestone_id) {
      const row = i + 1;
      sheet.getRange(row, 3).setValue(p.milestone_name);
      sheet.getRange(row, 4).setValue(p.priority);
      sheet.getRange(row, 5).setValue(p.status);
      sheet.getRange(row, 6).setValue(p.completed_date || '');
      sheet.getRange(row, 7).setValue(p.notes || '');
      return { success: true };
    }
  }
  return { error: 'Milestone not found' };
}

function addUpdate(p) {
  const sheet = getSheet('Updates');
  const id = generateId('U', sheet);
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  sheet.appendRow([id, p.task_id, today, p.update_text]);
  return { success: true, update_id: id };
}

function deleteTask(p) {
  const sheet = getSheet('Tasks');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === p.task_id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { error: 'Task not found' };
}

function deleteMilestone(p) {
  const sheet = getSheet('Milestones');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === p.milestone_id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { error: 'Milestone not found' };
}
