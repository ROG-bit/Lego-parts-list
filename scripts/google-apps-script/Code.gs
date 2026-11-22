/**
 * ROG Bricks — Google Apps Script REST API for LEGO_Inventory_DB
 *
 * Sheet Tabs (created automatically on first sync):
 *   1. Sets:      Set_Num | Set_Name | Set_Img_URL | Total_Parts | Found_Parts | Status | Last_Updated
 *   2. Inventory: Record_ID | Set_Num | Part_Num | Part_Name | Color_Name | Color_Hex | Part_Img_URL | Qty_Required | Qty_Found | Is_Complete | BrickLink_Part_ID | BrickLink_Color_ID
 *
 * Deployment:
 *   Extensions -> Apps Script -> Paste this file -> Deploy -> New deployment -> Web app
 *   Execute as: Me | Who has access: Anyone
 */

const SETS_SHEET = 'Sets';
const INVENTORY_SHEET = 'Inventory';

const SETS_HEADERS = [
  'Set_Num',
  'Set_Name',
  'Set_Img_URL',
  'Total_Parts',
  'Found_Parts',
  'Status',
  'Last_Updated',
];

const INVENTORY_HEADERS = [
  'Record_ID',
  'Set_Num',
  'Part_Num',
  'Part_Name',
  'Color_Name',
  'Color_Hex',
  'Part_Img_URL',
  'Qty_Required',
  'Qty_Found',
  'Is_Complete',
  'BrickLink_Part_ID',
  'BrickLink_Color_ID',
];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() >= 1) {
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    const existingHeaderCount = headerRange.getValues()[0].filter((value) => String(value).trim()).length;
    if (existingHeaderCount < headers.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * GET ?setId=77242-1  -> returns { ok: true, sets: [...], inventory: [...] }
 * GET (no params)     -> returns all sets and all inventory rows
 */
function doGet(e) {
  try {
    const setId = (e && e.parameter && e.parameter.setId) || '';
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const setsSheet = ss.getSheetByName(SETS_SHEET);
    const invSheet = ss.getSheetByName(INVENTORY_SHEET);

    const sets = [];
    if (setsSheet && setsSheet.getLastRow() > 1) {
      const values = setsSheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        if (!setId || String(row[0]) === String(setId)) {
          sets.push({
            Set_Num: String(row[0]),
            Set_Name: String(row[1]),
            Set_Img_URL: String(row[2] || ''),
            Total_Parts: Number(row[3] || 0),
            Found_Parts: Number(row[4] || 0),
            Status: String(row[5] || 'in_progress'),
            Last_Updated: String(row[6] || ''),
          });
        }
      }
    }

    const inventory = [];
    if (invSheet && invSheet.getLastRow() > 1) {
      const values = invSheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        if (!setId || String(row[1]) === String(setId)) {
          inventory.push({
            Record_ID: String(row[0]),
            Set_Num: String(row[1]),
            Part_Num: String(row[2]),
            Part_Name: String(row[3]),
            Color_Name: String(row[4]),
            Color_Hex: String(row[5] || '94A3B8'),
            Part_Img_URL: String(row[6] || ''),
            Qty_Required: Number(row[7] || 0),
            Qty_Found: Number(row[8] || 0),
            Is_Complete: row[9] === true || String(row[9]).toUpperCase() === 'TRUE',
            BrickLink_Part_ID: String(row[10] || ''),
            BrickLink_Color_ID: String(row[11] || ''),
          });
        }
      }
    }

    return jsonResponse_({ ok: true, sets: sets, inventory: inventory });
  } catch (err) {
    return jsonResponse_({ ok: false, message: String(err) });
  }
}

/**
 * POST body (text/plain JSON):
 * {
 *   action: 'syncSet',
 *   set: { Set_Num, Set_Name, Set_Img_URL, Total_Parts, Found_Parts, Status, Last_Updated },
 *   inventory: [{ Record_ID, Set_Num, Part_Num, Part_Name, Color_Name, Color_Hex, Part_Img_URL, Qty_Required, Qty_Found, Is_Complete }]
 * }
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const setsSheet = getOrCreateSheet_(SETS_SHEET, SETS_HEADERS);
    const invSheet = getOrCreateSheet_(INVENTORY_SHEET, INVENTORY_HEADERS);

    if (payload.action === 'deleteSet' && payload.setNum) {
      const target = String(payload.setNum);
      const sRows = setsSheet.getDataRange().getValues();
      for (let i = sRows.length - 1; i >= 1; i--) {
        if (String(sRows[i][0]) === target) {
          setsSheet.deleteRow(i + 1);
        }
      }
      const iRows = invSheet.getDataRange().getValues();
      for (let i = iRows.length - 1; i >= 1; i--) {
        if (String(iRows[i][1]) === target) {
          invSheet.deleteRow(i + 1);
        }
      }
      return jsonResponse_({ ok: true, message: 'Deleted ' + target + ' from Google Sheets.' });
    }

    // 1. Upsert Set row
    if (payload.set && payload.set.Set_Num) {
      const s = payload.set;
      const setRow = [
        s.Set_Num,
        s.Set_Name,
        s.Set_Img_URL || '',
        Number(s.Total_Parts || 0),
        Number(s.Found_Parts || 0),
        s.Status || 'in_progress',
        s.Last_Updated || new Date().toISOString(),
      ];

      const existingSets = setsSheet.getDataRange().getValues();
      let foundRowIdx = -1;
      for (let i = 1; i < existingSets.length; i++) {
        if (String(existingSets[i][0]) === String(s.Set_Num)) {
          foundRowIdx = i + 1;
          break;
        }
      }
      if (foundRowIdx > 0) {
        setsSheet.getRange(foundRowIdx, 1, 1, SETS_HEADERS.length).setValues([setRow]);
      } else {
        setsSheet.appendRow(setRow);
      }
    }

    // 2. Batch upsert Inventory rows
    const items = payload.inventory || [];
    if (items.length > 0) {
      const existingInv = invSheet.getDataRange().getValues();
      const rowIndexById = new Map();
      for (let i = 1; i < existingInv.length; i++) {
        rowIndexById.set(String(existingInv[i][0]), i + 1);
      }

      const toAppend = [];
      for (let j = 0; j < items.length; j++) {
        const r = items[j];
        const rowVals = [
          r.Record_ID,
          r.Set_Num,
          r.Part_Num,
          r.Part_Name,
          r.Color_Name,
          r.Color_Hex || '94A3B8',
          r.Part_Img_URL || '',
          Number(r.Qty_Required || 0),
          Number(r.Qty_Found || 0),
          Boolean(r.Is_Complete),
          r.BrickLink_Part_ID || '',
          r.BrickLink_Color_ID || '',
        ];

        const existingRow = rowIndexById.get(String(r.Record_ID));
        if (existingRow) {
          invSheet.getRange(existingRow, 1, 1, INVENTORY_HEADERS.length).setValues([rowVals]);
        } else {
          toAppend.push(rowVals);
        }
      }

      if (toAppend.length > 0) {
        invSheet
          .getRange(invSheet.getLastRow() + 1, 1, toAppend.length, INVENTORY_HEADERS.length)
          .setValues(toAppend);
      }
    }

    return jsonResponse_({
      ok: true,
      updated: items.length,
      message: 'Synced ' + items.length + ' parts to Google Sheets.',
    });
  } catch (err) {
    return jsonResponse_({ ok: false, message: String(err) });
  }
}
