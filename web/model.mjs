const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function selectedRecords(records, query, province, status) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  return records.filter(
    (r) =>
      (province === "all" || province === r.province) &&
      (status === "all" || r.claims.some((c) => c.status === status)) &&
      words.every((w) =>
        fold([r.name, r.date, r.province, ...r.description].join(" "))
          .includes(w),
      ),
  );
}
export function joined(lines) {
  const text = (lines || []).join(" ");
  return !text || text === "-" ? "No entry published" : text;
}
