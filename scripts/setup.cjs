const p=require('../package.json')
p.private=true;p.version='0.1.0';p.type='module';delete p.main; delete p.license
p.scripts={dev:"vite",test:"tsx --test tests/game.test.ts","test:e2e":"node tests/play.mjs",build:"tsc && vite build","build:offline":"tsc && vite build --mode offline && node scripts/offline.mjs","build:release":"npm run build && npm run build:offline"}
p.dependencies={}
for(const k of ['react','react-dom','matter-js']){p.dependencies[k]=p.devDependencies[k];delete p.devDependencies[k]}
require('fs').writeFileSync('package.json',JSON.stringify(p,null,2))