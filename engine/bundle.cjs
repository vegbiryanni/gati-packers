const fs=require('node:fs'),esbuild=require("esbuild");
const code=['models','goods','render'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n');
esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd(),sourcefile:"gati-models.js"},nodePaths:require.resolve.paths("three"),bundle:true,minify:true,supported:{'template-literal':false},outfile:'../docs/assets/scene3d.js'});
fs.copyFileSync(require('node:path').resolve(require.resolve('three'),'../../LICENSE'),'../docs/assets/three-license.txt')
