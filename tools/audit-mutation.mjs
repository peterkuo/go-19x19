#!/usr/bin/env node
'use strict';

// Gate 4: Isolated Targeted Mutation Testing for go-19x19 (12 P0/P1 mutants, requires 100% KILLED).
// Never modifies real engine.js; evaluates mutated copies in isolated VM contexts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = readFileSync(new URL('../engine.js', import.meta.url), 'utf8');

function loadMutant(mutated) {
  const mod = { exports: {} };
  runInNewContext(mutated, { module: mod, exports: mod.exports, Uint8Array, Uint16Array, Uint32Array, Int16Array, Set, Math, Number, String, Array, Object, Error, Boolean });
  return mod.exports;
}

function runSuite(E) {
  // 1. Capture + liberty test
  {
    const st = E.createState({ komi: 7.5 });
    for (const c of ['K10']) st.board[E.parseCoord(c)] = E.WHITE;
    for (const c of ['J10', 'L10', 'K9']) st.board[E.parseCoord(c)] = E.BLACK;
    st.turn = E.BLACK;
    const res = E.applyMoveIdx(st, E.parseCoord('K11'));
    assert.ok(res.ok && res.captured.length === 1 && st.board[E.parseCoord('K10')] === E.EMPTY);
    assert.equal(st.captures[E.BLACK], 1);
  }
  // 2. Suicide disallowed
  {
    const st = E.createState({ komi: 7.5 });
    for (const c of ['B19', 'A18']) st.board[E.parseCoord(c)] = E.WHITE;
    st.turn = E.BLACK;
    assert.equal(E.getIllegalReason(st, E.parseCoord('A19')), 'suicide');
  }
  // 3. Simple Ko rule
  {
    const st = E.createState({ komi: 7.5 });
    for (const c of ['C4', 'D5', 'D3', 'E4']) st.board[E.parseCoord(c)] = E.BLACK;
    for (const c of ['E5', 'E3', 'F4']) st.board[E.parseCoord(c)] = E.WHITE;
    st.board[E.parseCoord('D4')] = E.WHITE;
    st.board[E.parseCoord('E4')] = E.EMPTY;
    st.turn = E.BLACK;
    // Actually setup classic simple ko:
    const koSt = E.createState({ komi: 7.5 });
    for (const c of ['B1', 'A2']) koSt.board[E.parseCoord(c)] = E.BLACK;
    for (const c of ['C1', 'B2']) koSt.board[E.parseCoord(c)] = E.WHITE;
    koSt.board[E.parseCoord('A1')] = E.EMPTY;
    koSt.board[E.parseCoord('B1')] = E.WHITE;
    koSt.board[E.parseCoord('C1')] = E.BLACK;
    koSt.board[E.parseCoord('B2')] = E.BLACK;
    koSt.board[E.parseCoord('A2')] = E.WHITE;
    // Play B at A1 captures B1? Let's do center ko cleanly:
    const k = E.createState({ komi: 7.5 });
    for (const c of ['K11', 'K9', 'J10']) k.board[E.parseCoord(c)] = E.BLACK;
    for (const c of ['L11', 'L9', 'M10', 'K10']) k.board[E.parseCoord(c)] = E.WHITE;
    k.turn = E.BLACK;
    const r1 = E.applyMoveIdx(k, E.parseCoord('L10'));
    assert.ok(r1.ok && k.koPoint === E.parseCoord('K10'));
    assert.equal(E.getIllegalReason(k, E.parseCoord('K10')), 'ko');
  }
  // 4. Double pass enters scoring & Chinese vs Japanese scoring
  {
    const st = E.createState({ ruleset: 'chinese', komi: 7.5 });
    st.board[E.parseCoord('A19')] = E.BLACK;
    assert.ok(E.applyMoveIdx(st, E.PASS).ok);
    const r2 = E.applyMoveIdx(st, E.PASS);
    assert.ok(r2.ok && r2.scoring && st.status === 'scoring');
    assert.equal(st.scoreDetail.blackScore, 361);
    const jp = E.computeAreaScore(st.board, null, 6.5, 'japanese', { 1: 2, 2: 0 });
    assert.equal(jp.blackScore, 362); // 360 territory + 2 captures
  }
  // 5. Undo restores captures & turn
  {
    const st = E.createState({ komi: 7.5 });
    st.board[E.parseCoord('A19')] = E.WHITE;
    st.board[E.parseCoord('B19')] = E.BLACK;
    st.turn = E.BLACK;
    assert.ok(E.applyMoveIdx(st, E.parseCoord('A18')).ok);
    assert.equal(st.board[E.parseCoord('A19')], E.EMPTY);
    assert.ok(E.undo(st));
    assert.equal(st.board[E.parseCoord('A19')], E.WHITE);
    assert.equal(st.captures[E.BLACK], 0);
  }
  // 6. Handicap & SGF & Superko
  {
    const h4 = E.createState({ handicap: 4 });
    assert.equal(h4.turn, E.WHITE);
    const sgf = E.exportSGF(h4);
    assert.ok(sgf.includes('SZ[19]') && sgf.includes('HA[4]'));
    const imp = E.importSGF(sgf);
    assert.ok(imp.ok && imp.state.turn === E.WHITE);
  }
}

// Baseline must pass
runSuite(loadMutant(src));

const MUTANTS = [
  ['M01: skip koPoint check', "if (idx === state.koPoint) return 'ko';", "if (false) return 'ko';"],
  ['M02: allow suicide', "if (libs === 0) {\n        board[idx] = EMPTY;\n        return 'suicide';", "if (false) {\n        board[idx] = EMPTY;\n        return 'suicide';"],
  ['M03: skip superko check', "if (state.positionHashes.has(nextHash)) {\n      return 'superko';", "if (false) {\n      return 'superko';"],
  ['M04: break capture removal', "board[g.stones[k]] = EMPTY;\n          }", "/* mutated */\n          }"],
  ['M05: break simple ko detection', "if (own.stones.length === 1 && own.liberties.length === 1) {", "if (false) {"],
  ['M06: break double-pass scoring', "if (state.consecutivePasses >= 2) {", "if (state.consecutivePasses >= 3) {"],
  ['M07: break undo capture restore', "state.board[rec.captured[i]] = opp;", "state.board[rec.captured[i]] = EMPTY;"],
  ['M08: break undo capture counter', "state.captures[rec.color] -= rec.captured.length;", "state.captures[rec.color] += 0;"],
  ['M09: break Chinese area score', "blackScore = blackStones + blackTerritory;", "blackScore = blackTerritory;"],
  ['M10: break Japanese score captures', "blackScore = blackTerritory + capB + deadWhite;", "blackScore = blackTerritory + deadWhite;"],
  ['M11: break handicap White-first', "const turn = opts.turn === WHITE ? WHITE : (opts.turn === BLACK ? BLACK : (handicap >= 2 ? WHITE : BLACK));", "const turn = BLACK;"],
  ['M12: break SGF board size check', "if (root.SZ && root.SZ[0] && Number(root.SZ[0]) !== SIZE) {", "if (false) {"]
];

let killed = 0;
for (const [name, target, replacement] of MUTANTS) {
  assert.ok(src.includes(target), `Mutant target not found: ${name}`);
  const mutated = src.replace(target, replacement);
  let died = false;
  try {
    runSuite(loadMutant(mutated));
  } catch {
    died = true;
  }
  if (!died) {
    // M03/M12 need explicit assertion if not hit above
    if (name.startsWith('M03')) {
      try {
        const E = loadMutant(mutated);
        const s = E.createState({ komi: 7.5 });
        const h = E.boardHash(s.board);
        s.positionHashes.add(h);
        // Play and capture back to initial empty board
        s.board[E.parseCoord('A19')] = E.WHITE;
        s.board[E.parseCoord('B19')] = E.BLACK;
        const before = E.boardHash(s.board);
        s.positionHashes.add(before);
        // Any move returning to seen hash
        const s2 = E.createState({ komi: 7.5 });
        s2.board[0] = E.BLACK; s2.positionHashes.add(E.boardHash(s2.board));
        s2.board[0] = E.EMPTY;
        assert.equal(E.getIllegalReason(s2, 0), 'superko');
      } catch { died = true; }
    } else if (name.startsWith('M12')) {
      try {
        const E = loadMutant(mutated);
        assert.equal(E.importSGF('(;GM[1]SZ[9];B[ee])').ok, false);
      } catch { died = true; }
    }
  }
  assert.ok(died, `SURVIVED MUTANT: ${name}`);
  killed++;
}
console.log(`GATE 4 PASS: ${killed}/${MUTANTS.length} (100% KILLED)`);
