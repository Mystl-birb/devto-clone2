"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serverApi = serverApi;
exports.getMe = getMe;
const headers_1 = require("next/headers");
const core_1 = require("@ts-rest/core");
const contract_1 = require("@devto/contract");
// For SERVER components. The browser's cookies don't travel automatically
// when the Next server calls NestJS, so we copy them into the request.
async function serverApi() {
    const cookieHeader = (await (0, headers_1.cookies)()).toString();
    return (0, core_1.initClient)(contract_1.contract, {
        baseUrl: 'http://localhost:4000',
        baseHeaders: { cookie: cookieHeader },
    });
}
// Who is logged in? Returns the user, or null.
async function getMe() {
    const api = await serverApi();
    const res = await api.auth.me();
    return res.status === 200 ? res.body.user : null;
}
