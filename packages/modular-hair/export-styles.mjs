import {writeFileSync} from 'node:fs';
import {hairstyles} from './styles.mjs';
writeFileSync(new URL('sample-hairstyles.json',import.meta.url),JSON.stringify(hairstyles)+'\n');
