"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.browserApi = void 0;
const core_1 = require("@ts-rest/core");
const contract_1 = require("@devto/contract");
// For CLIENT components (code running in the browser).
// baseUrl '' = same site: /api/... goes through the Next rewrite, and the
// browser attaches our login cookie by itself.
exports.browserApi = (0, core_1.initClient)(contract_1.contract, { baseUrl: '' });
