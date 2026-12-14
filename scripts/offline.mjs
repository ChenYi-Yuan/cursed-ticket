import {renameSync,copyFileSync,mkdirSync} from 'node:fs'
const path='dist-offline/Cursed-Ticket.html'
renameSync('dist-offline/index.html',path)
mkdirSync('dist/downloads',{recursive:true})
copyFileSync(path,'dist/downloads/Cursed-Ticket.html')