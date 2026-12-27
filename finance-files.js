// Small, deliberately limited adapter for flat statement worksheets. No workbook code is executed.
const FinanceFiles = (() => {
  const encoder = new TextEncoder(),
    decoder = new TextDecoder("utf-8", { fatal: true });
  const check = Money.requireValue;
  function xml(bytes) {
    const s = decoder.decode(bytes);
    check(!/<!DOCTYPE|<!ENTITY/i.test(s), "Unsupported XML declarations.");
    const root = new DOMParser().parseFromString(s, "application/xml");
    check(!root.querySelector("parsererror"), "Invalid spreadsheet.");
    return root;
  }
  async function sheet(file) {
    check(file.size <= 2000000, "Statements must be at most 2 MB.");
    if (/\.csv$/i.test(file.name)) return Money.csv(await file.text());
    check(/\.xlsx$/i.test(file.name), "Use a flat CSV or macro-free XLSX statement.");
    const data = new Uint8Array(await file.arrayBuffer()),
      v = new DataView(data.buffer);
    const u16 = (i) => v.getUint16(i, true),
      u32 = (i) => v.getUint32(i, true);
    const end = data.length - 22;
    check(end >= 0 && u32(end) === 0x06054b50 && u16(end + 10) < 250, "Unsupported ZIP container.");
    const files = new Map();
    let pos = u32(end + 16),
      total = 0;
    for (let i = 0; i < u16(end + 10); i++) {
      check(u32(pos) === 0x02014b50, "Invalid archive.");
      const n = u16(pos + 28),
        name = decoder.decode(data.slice(pos + 46, pos + 46 + n));
      check(
        !/vbaProject|\.bin$|\.\.\/|externalLinks|^\/|\\/i.test(name),
        "Embedded content is not supported.",
      );
      if (["xl/worksheets/sheet1.xml", "xl/sharedStrings.xml"].includes(name)) {
        const offset = u32(pos + 42),
          start = offset + 30 + u16(offset + 26) + u16(offset + 28);
        check(
          u32(offset) === 0x04034b50 && [0, 8].includes(u16(pos + 10)) && !files.has(name),
          "Unsupported worksheet.",
        );
        let stream = new Blob([data.slice(start, start + u32(pos + 20))]).stream();
        if (u16(pos + 10) === 8)
          stream = stream.pipeThrough(new DecompressionStream("deflate-raw"));
        const reader = stream.getReader(),
          chunks = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.length;
          if (total > 6000000) {
            await reader.cancel();
            throw Error("Worksheet expands beyond limit.");
          }
          chunks.push(value);
        }
        files.set(name, xml(new Uint8Array(await new Blob(chunks).arrayBuffer())));
      }
      pos += 46 + n + u16(pos + 30) + u16(pos + 32);
    }
    const shared = Array.from(
      files.get("xl/sharedStrings.xml")?.querySelectorAll("si") || [],
      (x) => x.textContent,
    );
    const root = files.get("xl/worksheets/sheet1.xml");
    check(root && !root.querySelector("f"), "Provide plain values on sheet 1 without formulas.");
    return Array.from(root.querySelectorAll("row"), (row) => {
      const out = [];
      for (const cell of row.querySelectorAll("c")) {
        const ref = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
        const i = ref
          ? [...ref].reduce((a, c) => 26 * a + c.charCodeAt(0) - 64, 0) - 1
          : out.length;
        check(i < 100, "Too many columns.");
        const value = cell.querySelector("v")?.textContent ?? cell.textContent;
        out[i] = cell.getAttribute("t") === "s" ? shared[Number(value)] : value;
      }
      return Array.from(out, (x) => x || "");
    });
  }
  function workbook(rows) {
    const quote = (x) =>
      String(x).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const ns = "http://schemas.openxmlformats.org/";
    const rel = ns + "officeDocument/2006/relationships";
    const relationship = (what, path) =>
      '<Relationships xmlns="' +
      ns +
      'package/2006/relationships"><Relationship Id="rId1" Type="' +
      rel +
      "/" +
      what +
      '" Target="' +
      path +
      '"/></Relationships>';
    const files = {
      "[Content_Types].xml":
        '<Types xmlns="' +
        ns +
        'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      "_rels/.rels": relationship("officeDocument", "xl/workbook.xml"),
      "xl/workbook.xml":
        '<workbook xmlns="' +
        ns +
        'spreadsheetml/2006/main" xmlns:r="' +
        rel +
        '"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets></workbook>',
      "xl/_rels/workbook.xml.rels": relationship("worksheet", "worksheets/sheet1.xml"),
      "xl/worksheets/sheet1.xml":
        '<worksheet xmlns="' +
        ns +
        'spreadsheetml/2006/main"><sheetData>' +
        rows
          .map(
            (row, i) =>
              '<row r="' +
              (i + 1) +
              '">' +
              row
                .map((v) =>
                  Number.isFinite(v)
                    ? `<c><v>${v}</v></c>`
                    : '<c t="inlineStr"><is><t>' + quote(Money.safeCell(v)) + "</t></is></c>",
                )
                .join("") +
              "</row>",
          )
          .join("") +
        "</sheetData></worksheet>",
    };
    const chunks = [],
      central = [];
    let offset = 0,
      length = 0;
    for (const [name, s] of Object.entries(files)) {
      const key = encoder.encode(name),
        a = encoder.encode(s);
      let crc = -1;
      for (const byte of a) {
        crc ^= byte;
        for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      const head = new Uint8Array(30),
        h = new DataView(head.buffer);
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint32(14, ~crc, true);
      h.setUint32(18, a.length, true);
      h.setUint32(22, a.length, true);
      h.setUint16(26, key.length, true);
      const entry = new Uint8Array(46),
        d = new DataView(entry.buffer);
      d.setUint32(0, 0x02014b50, true);
      d.setUint16(4, 20, true);
      entry.set(head.slice(4), 6);
      d.setUint32(42, offset, true);
      chunks.push(head, key, a);
      central.push(entry, key);
      length += 46 + key.length;
      offset += 30 + key.length + a.length;
    }
    const end = new Uint8Array(22),
      v = new DataView(end.buffer);
    v.setUint32(0, 0x06054b50, true);
    v.setUint16(8, central.length / 2, true);
    v.setUint16(10, central.length / 2, true);
    v.setUint32(12, length, true);
    v.setUint32(16, offset, true);
    return new Blob([...chunks, ...central, end]);
  }
  return { sheet, workbook };
})();
