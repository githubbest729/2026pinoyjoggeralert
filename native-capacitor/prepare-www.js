// Copies the static PWA (parent folder) into ./www for Capacitor. Skips this folder and repo metadata.
const fs=require('fs'),path=require('path');
const src=path.resolve(__dirname,'..'),dst=path.resolve(__dirname,'www');
const skip=['native-capacitor','.github','.git','README.md','.well-known','node_modules','_headers'];
fs.rmSync(dst,{recursive:true,force:true});
fs.cpSync(src,dst,{recursive:true,filter:p=>!skip.some(s=>path.relative(src,p).split(path.sep)[0]===s)});
console.log('www ready:',fs.readdirSync(dst).join(', '));
