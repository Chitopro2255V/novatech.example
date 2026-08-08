const fs = require('fs');
const content = fs.readFileSync('_check.js', 'utf8');
const lines = content.split('\n');

// Find "We" occurrences
console.log("=== Lines containing 'We':");
for (let i = 0; i < lines.length; i++) {
  const idx = lines[i].indexOf('We');
  if (idx !== -1) {
    console.log(`Line ${i+1}, col ${idx}: ${lines[i]}`);
  }
}

// Count backticks
let backtickCount = 0;
for (let i = 0; i < content.length; i++) {
  if (content[i] === '`') backtickCount++;
}
console.log(`\nBacktick count: ${backtickCount} (should be even)`);

// Try vm compile
const vm = require('vm');
try {
  vm.compileFunction(content);
  console.log('VALID');
} catch(e) {
  console.log(`\nERROR: ${e.message}`);
  console.log(`Line: ${e.lineNumber}`);
  if (e.lineNumber) {
    const start = Math.max(0, e.lineNumber - 3);
    const end = Math.min(lines.length, e.lineNumber + 2);
    for (let i = start; i < end; i++) {
      console.log(`${i+1}: ${lines[i]}`);
    }
  }
}
