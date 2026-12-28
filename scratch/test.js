const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatch = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i);
const jsCode = scriptMatch[1];

const app = { innerHTML: '' };
const sandbox = {
  document: {
    getElementById: (id) => id === 'app' ? app : { hidden: false, value: '', select() {} },
    querySelectorAll: () => [],
    documentElement: { cloneNode: () => ({ querySelector: () => ({}), outerHTML: '' }) },
    createElement: () => ({ click() {} }),
  },
  localStorage: {},
  structuredClone,
  console,
  window: {},
  Math,
  Date,
  URL: { createObjectURL: () => '' },
  Blob: function() {},
};

const ctx = vm.createContext(sandbox);
vm.runInContext(jsCode, ctx, { filename: 'index.html' });

for (let r = 0; r <= 21; r++) {
  for (const inv of [false, true]) {
    try {
      vm.runInContext(`practice(${r}, ${inv})`, ctx);
    } catch (err) {
      console.log(`practice(${r}, ${inv}) FAILED: ${err.message}\n${err.stack}`);
    }
  }
}
