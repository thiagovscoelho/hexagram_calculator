'use strict';

const {existsSync} = require('node:fs');
const {join} = require('node:path');

// Development keeps the site in dist/. The release ZIP publishes at its root.
const project = join(__dirname, '../..');
const root = existsSync(join(project, 'index.html')) ? project : join(project, 'dist');
module.exports = (...parts) => join(root, ...parts);
