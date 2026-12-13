/* ==========================================================================
   PERMSEC PRANK TOKEN CODEC
   UTF-8-safe XOR + URL-safe Base64 encoder/decoder for personal prank links.
   Keeps friend's name & custom message hidden inside an innocent ?token=...
   ========================================================================== */

(function (global) {
  'use strict';

  const XOR_KEY = 'P3rmS3c_myOS_v3!';

  function utf8ToBytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const encoded = unescape(encodeURIComponent(str));
    const bytes = new Uint8Array(encoded.length);
    for (let i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
    return bytes;
  }

  function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder().decode(bytes);
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(bin));
  }

  function xorMask(bytes) {
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      out[i] = bytes[i] ^ XOR_KEY.charCodeAt(i % XOR_KEY.length);
    }
    return out;
  }

  function toUrlBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function fromUrlBase64(b64) {
    let norm = String(b64).replace(/-/g, '+').replace(/_/g, '/');
    while (norm.length % 4 !== 0) norm += '=';
    const bin = atob(norm);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function sanitizeText(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
  }

  function encodePrankToken(cfg) {
    const payload = {};
    const name = sanitizeText(cfg.name, 28);
    const msg = sanitizeText(cfg.msg, 80);
    const bait = sanitizeText(cfg.bait, 48);
    const reason = sanitizeText(cfg.reason, 64);
    const style = sanitizeText(cfg.style, 16);
    const game = sanitizeText(cfg.game, 12);

    if (name) payload.n = name;
    if (msg) payload.m = msg;
    if (bait && bait !== 'Система верификации v 3.0') payload.b = bait;
    if (reason) payload.r = reason;
    if (style && style !== 'mix') payload.s = style;
    if (game && game !== 'btn') payload.g = game; // 'auto' | 'btn' | 'off'

    const json = JSON.stringify(payload);
    if (json === '{}') return '';
    return toUrlBase64(xorMask(utf8ToBytes(json)));
  }

  function decodePrankToken(token) {
    if (!token || typeof token !== 'string') return null;
    try {
      const masked = fromUrlBase64(token.trim());
      const raw = xorMask(masked);
      const parsed = JSON.parse(bytesToUtf8(raw));
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        name: sanitizeText(parsed.n || '', 28),
        msg: sanitizeText(parsed.m || '', 80),
        bait: sanitizeText(parsed.b || '', 48),
        reason: sanitizeText(parsed.r || '', 64),
        style: sanitizeText(parsed.s || 'mix', 16),
        game: sanitizeText(parsed.g || 'btn', 12)
      };
    } catch (_) {
      return null;
    }
  }

  function parsePrankFromSearch(searchStr) {
    const params = new URLSearchParams(searchStr || (global.location ? global.location.search : ''));
    const token = params.get('token') || params.get('t') || params.get('sid');
    if (token) {
      const decoded = decodePrankToken(token);
      if (decoded) return decoded;
    }

    // Also allow plain readable params (?name=...&msg=...) as convenient fallback
    const name = sanitizeText(params.get('name') || '', 28);
    const msg = sanitizeText(params.get('msg') || '', 80);
    const bait = sanitizeText(params.get('bait') || '', 48);
    const reason = sanitizeText(params.get('reason') || '', 64);
    const style = sanitizeText(params.get('style') || 'mix', 16);
    const game = sanitizeText(params.get('game') || 'btn', 12);

    if (name || msg || bait || reason || style !== 'mix' || game !== 'btn') {
      return { name, msg, bait, reason, style, game };
    }
    return null;
  }

  global.PermSecPrank = {
    encodePrankToken,
    decodePrankToken,
    parsePrankFromSearch
  };
})(window);
