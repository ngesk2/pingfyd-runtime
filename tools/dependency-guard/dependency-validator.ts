/**
 * DEPENDENCY VALIDATOR
 */

import * as fs from 'fs';
import * as path from 'path';

const FORBIDDEN_IMPORTS = ['express', 'pg', 'redis', 'axios', 'websocket', 'ws', 'fs', 'path', 'process'];

function scan(replayDir: string) {
  let count = 0;
  const violations: string[] = [];
  
  function scanDirectory(dir: string): void {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.lstatSync(fullPath);
      if (!stat.isFile() && !stat.isDirectory()) throw new Error(`Unsupported entry: ${fullPath}`);
      
      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else if (file.endsWith('.ts') || file.endsWith('.js')) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        count++;
        
        for (const forbidden of FORBIDDEN_IMPORTS) {
          const regex = new RegExp(`import.*from\\s*['"]${escapedRegex(forbidden)}`, 'g');
          if (regex.test(content)) {
            violations.push(`${fullPath}: imports ${forbidden}`);
          }
        }
        
        if (content.includes('process.env')) {
          violations.push(`${fullPath}: accesses process.env`);
        }
      }
    }
  }
  
  scanDirectory(replayDir);
  return { violations, count };
}

function escapedRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function validateReplayDependencies(replayDir: string): string[] {
  return scan(replayDir).violations;
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 1 || !args[0].trim()) {
      throw new Error('Usage: dependency-validator <replay-directory>');
    }
    const { violations, count } = scan(path.resolve(args[0]));
    if (!count) throw new Error('No JS or TS files found');
    if (violations.length) {
      console.error(violations.sort().join('\n'));
      process.exitCode = 1;
    } else {
      console.log(`Checked ${count} files`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
}
