// Next expects --hostname and refuses unknown options from static preview runners.
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
const next=createRequire(import.meta.url).resolve('next/dist/bin/next')
const flags=process.argv.slice(2).filter(s=>s!=='--strictPort').map(s=>s==='--host'?'--hostname':s)
const child=spawn(process.execPath,[next,'dev','--webpack',...flags],{stdio:'inherit'})
for(const signal of ['SIGTERM','SIGINT']) process.on(signal,()=>child.kill(signal))
child.on('exit',code=>process.exit(code??0))
