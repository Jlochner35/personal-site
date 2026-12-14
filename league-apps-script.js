/**
 * Stanley Cuphead Fantasy League — Apps Script
 * Deploy as Web App: Execute as Me, Who has access: Anyone
 *
 * GET:
 *   ?view=standings
 *   ?view=transactions
 *   ?view=teamAssets&team=Altitude
 *   ?view=rosters
 *   ?view=rules
 *   ?view=schedule
 *   ?view=dues
 *   ?view=graphs
 *
 * POST: JSON body with team, pass, action, actingAssets, receivingTeam, receivingAssets, notes
 */

const SHEET_ID = '1kOfULhuJYzYnWMTpsyBxOg9FsUlhFcfgQA243Y1oqng';
const LEDGER_SHEET = 'Transactions'; // new tab you will create
const PASSPHRASE = 'cuphead';

function doGet(e) {
  const view = (e && e.parameter && e.parameter.view) || 'standings';
  const team = e && e.parameter && e.parameter.team;
  let data;
  try {
    switch (view) {
      case 'standings':    data = getStandings(); break;
      case 'transactions': data = getTransactions(); break;
      case 'teamAssets':   data = getTeamAssets(team); break;
      case 'rosters':      data = getRosters(); break;
      case 'rules':        data = getRules(); break;
      case 'schedule':     data = getSchedule(); break;
      case 'dues':         data = getDues(); break;
      case 'graphs':       data = getGraphs(); break;
      default:             data = { error: 'unknown view' };
    }
  } catch (err) {
    data = { error: err.toString() };
  }
  return jsonResponse(data);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (!body.team || !body.pass || body.pass !== PASSPHRASE) {
      return jsonResponse({ ok: false, error: 'invalid team or passphrase' });
    }
    const sheet = getSheet(LEDGER_SHEET);
    if (!sheet) return jsonResponse({ ok: false, error: 'Transactions sheet not found' });
    sheet.appendRow([
      new Date(),
      body.team || '',
      body.action || '',
      body.actingAssets || '',
      body.receivingTeam || '',
      body.receivingAssets || '',
      body.notes || ''
    ]);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(name) {
  return SpreadsheetApp.openById(SHEET_ID).getSheetByName(name);
}

function getStandings() {
  const sheet = getSheet('Vw Team Stats');
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  return values.slice(1, 12).map((row, i) => ({
    rank: i + 1,
    team: row[3] || '',
    pts: row[5] || '',
    gp: row[6] || ''
  })).filter(r => r.team);
}

function getTeamAssets(team) {
  if (!team) return { players: [] };
  // Pull from PlayerSummary or active roster view — adjust column indexes to match your sheet
  const sheet = getSheet('PlayerSummary') || getSheet('Vw Draft');
  if (!sheet) return { players: [] };
  const values = sheet.getDataRange().getValues();
  const players = [];
  // Example: assume column 0 = team, column 1 = player (change to match reality)
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === team.trim()) {
      const name = values[i][1];
      if (name) players.push(String(name));
    }
  }
  return { players: [...new Set(players)] };
}

function getTransactions() {
  const sheet = getSheet(LEDGER_SHEET);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  return values.slice(1).reverse().slice(0, 50).map(row => ({
    time: row[0] ? (row[0] instanceof Date ? Utilities.formatDate(row[0], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : row[0]) : '',
    team: row[1] || '',
    action: row[2] || '',
    actingAssets: row[3] || '',
    receivingTeam: row[4] || '',
    receivingAssets: row[5] || '',
    notes: row[6] || ''
  }));
}

function getRosters() { return { message: 'wire to active roster view' }; }
function getRules() {
  const sheet = getSheet('Rule Format Comparison');
  return sheet ? { rows: sheet.getDataRange().getValues().slice(0, 20) } : { message: 'not found' };
}
function getSchedule() { return { message: 'wire to Today / PlayoffSchedule' }; }
function getDues() {
  const sheet = getSheet('Vw Dues + OT CH');
  return sheet ? { rows: sheet.getDataRange().getValues().slice(0, 20) } : { message: 'not found' };
}
function getGraphs() { return { message: 'wire to Graph sheet' }; }
