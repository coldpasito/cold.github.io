const fs=require('node:fs');
const path=require('node:path');
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8');
const types={'.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp'};
function embed(file) {
  return 'data:'+types[path.extname(file)]+';base64,'+fs.readFileSync(file).toString('base64');
}
const style=read('style.css').replace(/@import url\("\.\/(.*?)"\);/g,(_,name)=>read(name));
const page=read('index.html')
 .replace(/ *<link rel="preload".*?>/g,'')
 .replace(/<link rel="stylesheet".*?>/,()=>'<style>'+style+'</style>')
 .replace(/ *<script defer src=".*?"><\/script>/g,'')
 .replace(/assets\/[\w.-]+\.(?:webp|ttf|svg)/g,embed)
 .replace('</body>',()=>'<script>'+read('assets/gsap.min.js')+'\n</script>\n<script>'+read('app.js')+'</script>\n</body>')
 .replace('</html>',()=>'<!--\n'+read('assets/OFL.txt')+'\n-->\n</html>');
fs.writeFileSync('Колорит.html',page);
