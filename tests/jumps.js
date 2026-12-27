// Inserted only in a disposable copy by play.py. All distances are in metres.
function sampleJumps() {
  renderer.setAnimationLoop(null);
  started = true;
  intro = false;
  dt = 1 / 60;
  frame = 771;
  t = 21;
  const samples = [];
  const sitesToCheck = [[0, 103], [0, 89], [laneX, 435], [34, 314], [-41, 87]];
  for (const [x, z] of sitesToCheck) {
    for (const speed of [5, 7.8, 10.5, 15.8]) {
      for (const phase of [0.1, 1.83, 3.29, 5.73]) {
        resetFlight();
        Object.assign(P, {x, z, y: ground(x, z), mounted: true, speed, hit: 0,
                          attack: 0, block: false, dodge: 0, yaw: 0, turn: 0});
        Object.assign(H, {x, z, y: P.y, phase, speed, stamina: 100, tired: false, yaw: 0});
        yaw = 0;
        keys.KeyW = true;
        keys.ShiftLeft = speed > 9;
        t += 0.3;
        alignRider(dt);
        jumpHorse();
        if (!leap.active) throw new Error("Jump failed to start");

        let touchdown = -1, penetration = 0, compression = 0;
        const first = [null, null, null, null];
        for (let step = 0; step < 118; step++) {
          t += dt;
          move();
          alignRider(dt);
          if (!leap.active && touchdown < 0) touchdown = step;
          compression = max(compression, leap.compression);
          hero.hooves.forEach((hoof, i) => {
            const p = hoof.localToWorld(V(0, -0.182, -0.048));
            const gap = p.y - ground(p.x, p.z);
            penetration = max(penetration, -gap);
            if (touchdown >= 0 && first[i] === null && gap < 0.014) {
              first[i] = step - touchdown;
            }
          });
          if (touchdown >= 0 && step > touchdown + 20) break;
        }
        const fore = min(first[0] ?? 999, first[1] ?? 999);
        const hind = min(first[2] ?? 999, first[3] ?? 999);
        samples.push({x, z, speed, phase, fore, hind, touchdown, compression, penetration});
      }
    }
  }
  return samples;
}

window.landingSamples = sampleJumps();
