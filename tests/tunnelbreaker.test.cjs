const test = require('node:test');
const assert = require('node:assert/strict');
const TB = require('../js/games/tunnelbreaker.js');

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

test('TunnelBreaker defines 8 handcrafted levels with exact 28x24 grids, special bricks, and zero Dutch text', () => {
    assert.equal(TB.LEVELS.length, 8);
    assert.equal(TB.THEMES.length, 4);
    assert.equal(TB.SPEED_MODES.length, 3);
    assert.equal(Object.keys(TB.POWERUPS).length, 6);

    const slugs = new Set();
    for (let i = 0; i < TB.LEVELS.length; i++) {
        const { grid, totalBreakable, steelCount, level } = TB.buildLevelGrid(i);
        assert.equal(level.id, i + 1);
        assert.ok(!slugs.has(level.slug), `Duplicate slug: ${level.slug}`);
        slugs.add(level.slug);

        assert.equal(grid.length, TB.ROWS);
        for (const row of grid) assert.equal(row.length, TB.COLS);

        assert.ok(totalBreakable >= 250, `Level ${level.id} should have rich dense brick wall (got ${totalBreakable})`);
        assert.ok(steelCount >= 80, `Level ${level.id} should define clear steel corridor structure (got ${steelCount})`);

        let prisms = 0, bombs = 0, golds = 0;
        for (let r = 0; r < TB.ROWS; r++) {
            for (let c = 0; c < TB.COLS; c++) {
                if (grid[r][c] === TB.PRISM) prisms++;
                if (grid[r][c] === TB.BOMB) bombs++;
                if (grid[r][c] === TB.GOLD) golds++;
            }
        }
        assert.ok(prisms >= 2, `Level ${level.id} has at least 2 Split-Prisms`);
        assert.ok(bombs >= 3, `Level ${level.id} has at least 3 Bomb Stars`);
        assert.ok(golds >= 3, `Level ${level.id} has at least 3 Golden Treasure Bricks`);

        const combinedText = `${level.name} ${level.badge} ${level.hint}`;
        assert.ok(!DUTCH_FORBIDDEN.test(combinedText), `Forbidden Dutch wording in Level ${level.id}`);
    }

    for (const t of TB.THEMES) assert.ok(!DUTCH_FORBIDDEN.test(t.name));
    for (const s of TB.SPEED_MODES) assert.ok(!DUTCH_FORBIDDEN.test(`${s.label} ${s.desc}`));
    for (const p of Object.values(TB.POWERUPS)) assert.ok(!DUTCH_FORBIDDEN.test(p.label));
});

test('All 8 levels have 100% BFS-reachable breakable bricks from the open bottom arena', () => {
    for (let i = 0; i < TB.LEVELS.length; i++) {
        const { grid, level } = TB.buildLevelGrid(i);
        const vis = Array.from({ length: TB.ROWS }, () => new Array(TB.COLS).fill(false));
        const q = [];

        for (let c = 0; c < TB.COLS; c++) {
            if (grid[TB.ROWS - 1][c] !== TB.STEEL) {
                vis[TB.ROWS - 1][c] = true;
                q.push([TB.ROWS - 1, c]);
            }
        }
        assert.ok(q.length >= 2, `Level ${level.id} must have open tunnel entry on bottom row`);

        while (q.length) {
            const [r, c] = q.shift();
            for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < TB.ROWS && nc >= 0 && nc < TB.COLS && !vis[nr][nc] && grid[nr][nc] !== TB.STEEL) {
                    vis[nr][nc] = true;
                    q.push([nr, nc]);
                }
            }
        }

        let unreachable = 0;
        for (let r = 0; r < TB.ROWS; r++) {
            for (let c = 0; c < TB.COLS; c++) {
                if (TB.isBreakable(grid[r][c]) && !vis[r][c]) unreachable++;
            }
        }
        assert.equal(unreachable, 0, `Level ${level.id} (${level.slug}) has ${unreachable} unreachable breakable bricks`);
    }
});

test('Default laser aim hits breakable bricks on all 8 levels and threads Level 1 zigzag tunnel into upper ocean', () => {
    for (let i = 0; i < TB.LEVELS.length; i++) {
        const { grid, level } = TB.buildLevelGrid(i);
        const trace = TB.traceAimLaser(level.defaultPaddleX, TB.PADDLE_Y - 13.5, level.defaultAimDeg, grid, 6);
        assert.equal(trace.hitBreakable, true, `Level ${level.id} default laser should target a breakable brick`);
        assert.ok(trace.points.length >= 2, `Level ${level.id} laser returns polyline points`);
        if (level.id === 1) {
            assert.equal(trace.reachedUpperOcean, true, 'Level 1 default laser must thread the zigzag steel tunnel into the upper brick ocean');
        }
    }
});

test('Sub-stepped physics prevents tunneling through steel walls, bounces off bricks, and supports Fireball piercing', () => {
    const empty = Array.from({ length: TB.ROWS }, () => new Array(TB.COLS).fill(TB.EMPTY));
    // Place a single horizontal steel wall across row 10
    for (let c = 0; c < TB.COLS; c++) empty[10][c] = TB.STEEL;

    // Very fast upward ball (900 px/s, dt=0.033s -> 30px jump, larger than 16px steel wall!)
    const fastBall = { x: 224, y: 11 * TB.CELL + 10, vx: 60, vy: -900 };
    const steelHits = TB.stepBallPhysics(fastBall, empty, 0.033, 902, false);
    assert.ok(steelHits.some(h => h.kind === 'steel'), 'Fast ball detects steel wall collision');
    assert.ok(fastBall.y >= 11 * TB.CELL + TB.BALL_R - 1, 'Fast ball does NOT tunnel past row 10 steel wall');
    assert.ok(fastBall.vy > 0, 'Fast ball rebounds cleanly downward off steel wall');

    // Breakable brick bounce vs Fireball pierce
    const brickGrid = Array.from({ length: TB.ROWS }, () => new Array(TB.COLS).fill(TB.EMPTY));
    brickGrid[10][14] = TB.BRICK;
    const bx = 14 * TB.CELL + TB.CELL / 2;

    const normalBall = { x: bx, y: 11 * TB.CELL + 6, vx: 30, vy: -400 };
    const normalHits = TB.stepBallPhysics(normalBall, brickGrid, 0.025, 401, false);
    assert.ok(normalHits.some(h => h.kind === 'brick' && h.r === 10 && h.c === 14));
    assert.ok(normalBall.vy > 0, 'Normal ball bounces back from breakable brick');

    const fireBall = { x: bx, y: 11 * TB.CELL + 6, vx: 30, vy: -400 };
    const fireHits = TB.stepBallPhysics(fireBall, brickGrid, 0.025, 401, true);
    assert.ok(fireHits.some(h => h.kind === 'brick' && h.r === 10 && h.c === 14));
    assert.ok(fireBall.vy < 0, 'Fireball pierces through breakable brick without reversing vy');

    // Fireball STILL bounces off steel walls!
    const fireVsSteel = { x: 224, y: 11 * TB.CELL + 6, vx: 30, vy: -400 };
    const fSteelHits = TB.stepBallPhysics(fireVsSteel, empty, 0.025, 401, true);
    assert.ok(fSteelHits.some(h => h.kind === 'steel'));
    assert.ok(fireVsSteel.vy > 0, 'Fireball still bounces off indestructible steel walls');
});

test('Paddle bounce physics and anti-horizontal-trap guard keep speeds exact and angles safe', () => {
    const speed = 400;
    const left = TB.computePaddleBounce(160, 200, 80, speed);
    const center = TB.computePaddleBounce(200, 200, 80, speed);
    const right = TB.computePaddleBounce(240, 200, 80, speed);

    assert.ok(left.vx < -250 && left.vy < 0, 'Left paddle edge sends ball up-left');
    assert.ok(Math.abs(center.vx) < 0.01 && center.vy < -399, 'Center paddle sends ball straight up');
    assert.ok(right.vx > 250 && right.vy < 0, 'Right paddle edge sends ball up-right');

    for (const v of [left, center, right]) {
        assert.ok(Math.abs(Math.hypot(v.vx, v.vy) - speed) < 0.01, 'Bounce preserves exact target speed');
    }

    // Flat horizontal velocity gets rescued to safe vertical slope
    const rescued = TB.enforceMinVerticalVelocity(400, 2, speed);
    assert.ok(Math.abs(rescued.vy) >= speed * 0.219, 'Minimum vertical speed enforced');
    assert.ok(Math.abs(Math.hypot(rescued.vx, rescued.vy) - speed) < 0.01, 'Rescued velocity normalized');
});

test('cleanProgress sanitizes corrupt inputs and enforces safe bounds', () => {
    const clean = TB.cleanProgress({
        unlockedLevel: 99,
        highScore: -50,
        bestStarsByLevel: { 1: 3, 2: 9, 99: 3, 3: 2 },
        themeId: 'invalid_theme',
        speedMode: 'warp_speed',
        totalBricksBroken: '1450'
    });
    assert.equal(clean.unlockedLevel, 8);
    assert.equal(clean.highScore, 0);
    assert.deepEqual(clean.bestStarsByLevel, { 1: 3, 3: 2 });
    assert.equal(clean.themeId, 'sapphire');
    assert.equal(clean.speedMode, 'calm');
    assert.equal(clean.totalBricksBroken, 1450);

    const fresh = TB.cleanProgress(null);
    assert.equal(fresh.unlockedLevel, 3);
    assert.equal(fresh.themeId, 'sapphire');
    assert.equal(fresh.speedMode, 'calm');
});
