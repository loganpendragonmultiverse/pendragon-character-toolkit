import {writeFileSync} from 'node:fs';
import {sampleLibrary} from './samples.mjs';
writeFileSync(new URL('sample-library.json',import.meta.url),JSON.stringify(sampleLibrary,null,2)+'\n');
