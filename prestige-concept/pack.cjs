const fs = require('node:fs');
const types = {ttf:'font/ttf',webp:'image/webp',svg:'image/svg+xml'};
const read = file=>fs.readFileSync(file,'utf8');
const css = read('style.css').replace(/@import url\("\.\/(\w+.css)"\);/g, (_, file)=>read(file));
const html = read('index.html').replace(/<link rel="preload"[^>]+>/,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script defer src="app.js"></script>','')
 .replace('  <img class="detail" src="assets/home.webp"', '  <img class="detail"')
 .replace(/assets\/[\w-]+\.(ttf|webp|svg)/g,(file,ext)=>'data:'+types[ext]+';base64,'+fs.readFileSync(file).toString('base64'))
 .replace('</body>',()=>'<script>'+read('app.js')+'</script></body>');
fs.writeFileSync('Престиж.html',html);
