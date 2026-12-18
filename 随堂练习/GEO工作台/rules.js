// 同一时刻以最后录入为准。没有记录就保持待测。
function latest(records) {
  return records.reduce((last, row) => !last || row.day >= last.day ? row : last, null);
}
function geoStatus(records) {
  return latest(records)?.result || '待测';
}
function geoTotals(questions) {
  const counts = {'出现':0, '未出现':0, '待测':0,'待确认':0};
  for (const q of questions) counts[geoStatus(q.records)]++;
  return counts;
}
