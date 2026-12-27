/**
 * VALKYRIE — THE DOOM PROTOCOL
 * One-Click Google Form + Google Sheets + Live JSON API Generator
 *
 * HOW TO USE (Takes ~60 seconds):
 * 1. Open https://script.google.com and create a New Project.
 * 2. Paste this entire file into Code.gs and save.
 * 3. Select `setupValkyrieFormAndSheet` from the top toolbar and click Run.
 *    -> It creates your Google Form + linked Google Sheet automatically!
 *    -> View Execution Log to copy the generated Form URL and Sheet URL.
 * 4. Click Deploy -> New Deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL and add to your project `.env.local`:
 *      NEXT_PUBLIC_GOOGLE_FORM_URL=<your_form_url>
 *      GOOGLE_APPS_SCRIPT_URL=<your_web_app_url>
 * 6. Restart Next.js. The 20-seat Arena Theatre will now reflect LIVE Google Sheets responses!
 */

const MAX_TEAMS = 20;
const SHEET_ID_PROP = "VALKYRIE_SHEET_ID";
const FORM_ID_PROP = "VALKYRIE_FORM_ID";

function setupValkyrieFormAndSheet() {
  const form = FormApp.create("VALKYRIE — THE DOOM PROTOCOL | Team Registration");
  form.setDescription(
    "4 JANUARY 2027 · 20 TEAMS · 4 MEMBERS EACH · FREE ENTRY.\n" +
      "Submit one response per team. Duplicate team names or emails are ignored. " +
      "Form automatically closes once 20 valid teams are registered."
  );
  form.setCollectEmail(true);
  form.setLimitOneResponsePerUser(true);

  form.addTextItem().setTitle("Team Name").setRequired(true);
  form.addTextItem().setTitle("Institution / Department").setRequired(false);
  form.addTextItem().setTitle("Member 1 Full Name (Team Leader)").setRequired(true);
  form.addTextItem().setTitle("Member 2 Full Name").setRequired(true);
  form.addTextItem().setTitle("Member 3 Full Name").setRequired(true);
  form.addTextItem().setTitle("Member 4 Full Name").setRequired(true);

  const ss = SpreadsheetApp.create("VALKYRIE — The Doom Protocol Responses");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  const props = PropertiesService.getScriptProperties();
  props.setProperty(FORM_ID_PROP, form.getId());
  props.setProperty(SHEET_ID_PROP, ss.getId());

  // Install submit trigger to auto-close form when 20 valid teams register
  ScriptApp.newTrigger("onValkyrieSubmit")
    .forForm(form)
    .onFormSubmit()
    .create();

  Logger.log("FORM_URL: " + form.getPublishedUrl());
  Logger.log("FORM_EDIT_URL: " + form.getEditUrl());
  Logger.log("SHEET_URL: " + ss.getUrl());
}

function getValidTeams_() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty(SHEET_ID_PROP);
  if (!sheetId) return [];

  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[0];
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];

  const seenNames = {};
  const seenEmails = {};
  const valid = [];

  // Row 0 is header: Timestamp, Email, Team Name, Dept, M1, M2, M3, M4
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const timestamp = row[0];
    const email = String(row[1] || "").trim().toLowerCase();
    const teamName = String(row[2] || "").trim();
    const m1 = String(row[4] || "").trim();
    const m2 = String(row[5] || "").trim();
    const m3 = String(row[6] || "").trim();
    const m4 = String(row[7] || "").trim();

    if (!teamName || !email || !m1 || !m2 || !m3 || !m4) continue;

    const nameKey = teamName.toLowerCase();
    if (seenNames[nameKey] || seenEmails[email]) continue;

    seenNames[nameKey] = true;
    seenEmails[email] = true;

    valid.push({
      slot: valid.length + 1,
      teamId: "VLK-" + String(valid.length + 1).padStart(2, "0"),
      submittedAt: timestamp ? new Date(timestamp).toISOString() : new Date().toISOString(),
    });

    if (valid.length >= MAX_TEAMS) break;
  }

  return valid;
}

function onValkyrieSubmit() {
  const props = PropertiesService.getScriptProperties();
  const formId = props.getProperty(FORM_ID_PROP);
  if (!formId) return;

  const valid = getValidTeams_();
  if (valid.length >= MAX_TEAMS) {
    const form = FormApp.openById(formId);
    form.setAcceptingResponses(false);
    form.setCustomClosedFormMessage(
      "ARENA FULL — All 20 valid team slots for VALKYRIE — THE DOOM PROTOCOL have been locked."
    );
  }
}

/**
 * Public sanitized telemetry endpoint (NEVER exposes emails, phone numbers, or raw sheet data).
 */
function doGet() {
  const valid = getValidTeams_();
  const slots = [];
  for (let i = 1; i <= MAX_TEAMS; i++) {
    const match = valid[i - 1];
    slots.push({
      slot: i,
      occupied: Boolean(match),
      teamId: match ? match.teamId : undefined,
      teamLabel: "TEAM SLOT " + String(i).padStart(2, "0"),
      submittedAt: match ? match.submittedAt : undefined,
    });
  }

  const payload = {
    registeredCount: valid.length,
    maxTeams: MAX_TEAMS,
    isFull: valid.length >= MAX_TEAMS,
    lastUpdated: new Date().toISOString(),
    source: "google-sheets",
    slots: slots,
  };

  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
