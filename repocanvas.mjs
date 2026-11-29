#!/usr/bin/env node
// Local RepoCanvas launcher: runs the mirrored bridge (open.mjs, unmodified) and mounts the
// Insights helper routes (/__rc_insights/*) on its HTTP server. Takes the same arguments as open.mjs:
//   node repocanvas.mjs --keep-alive --no-open --dist "C:\Temp\repocanvas.com" "<project folder>"
import http from 'node:http';
import { PREFIX, handleInsightsRequest } from './insights/bridge-ext.mjs';

const originalCreateServer = http.createServer;
http.createServer = function createServer(...args) {
  const i = args.findIndex((a) => typeof a === 'function');
  if (i >= 0) {
    const handler = args[i];
    args[i] = function insightsAware(req, res) {
      if (typeof req.url === 'string' && req.url.startsWith(PREFIX)) {
        handleInsightsRequest(req, res);
        return undefined;
      }
      // The bridge marks /assets/* as immutable for a year, but this local copy edits some bundles
      // in place (same file names), so make browsers revalidate them.
      if (typeof req.url === 'string' && req.url.startsWith('/assets/')) {
        const setHeader = res.setHeader.bind(res);
        res.setHeader = (name, value) => setHeader(name, String(name).toLowerCase() === 'cache-control' ? 'no-cache' : value);
      }
      return handler.call(this, req, res);
    };
  }
  return originalCreateServer.apply(this, args);
};

await import('./open.mjs');
