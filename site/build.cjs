// Pack the local demo, fonts and matching release archive into one offline page.
const fs = require('node:fs');
const path = require('node:path');
const output = process.argv[2];
if (!output) throw Error('Usage: node site/build.cjs <output.html>');
const read = name => fs.readFileSync(path.join(__dirname, name));
const source = name => read(name).toString('utf8');
const mime = {'.svg':'image/svg+xml', '.woff2':'font/woff2', '.webp':'image/webp', '.zip':'application/zip'};
function embed(file) {
  const type = mime[path.extname(file)];
  if (!type) throw Error('Unknown file type for ' + file);
  return 'data:' + type + ';base64,' + read(file).toString('base64');
}
const {version} = require('../.claude-plugin/plugin.json');
// The standalone board has no sibling product page or app frames.
const html = source('index.html')
  .replace(/<script data-site-route>[\s\S]*?<\/script>/, '')
  .replace('<head>', () => '<head>\n<!--' + source('../skills/everything-christmas/assets/optical/Allo-OFL.txt') + '-->\n')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) =>
    '<style>' + source(file).replace(/url\(([^()\s]+)\)/g, (_,asset) => 'url(' + embed(asset) + ')') + '</style>')
  .replace('href="../everything-christmas.zip"', () => 'href="' + embed('../everything-christmas.zip') + '"')
  .replace(/Download v[\d.]+ /, 'Download v' + version + ' ')
  .replace(/<script src="([^"]+)"><\/script>/g, (_,file) =>
    '<script>' + source(file).replace(/<\/script/gi,'<\\/script') + '</script>');
fs.writeFileSync(output,html);
