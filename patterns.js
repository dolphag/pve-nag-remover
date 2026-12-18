// 入力行 -> Chromeのmatch pattern配列
// 例: "pve.lan:8006"            -> http/https の両方 (path は /*)
//     "https://10.0.0.5:8006"   -> https://10.0.0.5:8006/*
//     "https://*.lan:8006/*"    -> そのまま
function lineToPatterns(line) {
  line = line.trim();
  if (!line || line.startsWith('#')) return [];
  const withPath = (u) => (/^[a-z*]+:\/\/[^/]+$/i.test(u) ? u + '/*' : u);
  if (/^(https?|\*):\/\//i.test(line)) return [withPath(line)];
  return [withPath('https://' + line), withPath('http://' + line)];
}
function textToPatterns(text) {
  return [...new Set(text.split('\n').flatMap(lineToPatterns))];
}
if (typeof module !== 'undefined') module.exports = { textToPatterns };
