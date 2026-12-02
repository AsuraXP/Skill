import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  InkedBox,
  InkedCylinder,
  OrbitRing3D,
  ParabolicDish,
  ProceduralTerrain3D,
  SafeThreeCanvas,
  SplineCameraRig,
  Starfield3D,
  makeProceduralTexture,
} from '../three/ThreeHelpers';
import { VignetteOverlay } from '../ui/Overlays';
import { progressInRange } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';

export const Beat02_Starter3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { durationFrames } = getBeatTiming('beat2_starter_3d', 114);
  const t = progressInRange(localFrame, 0, durationFrames);

  const { dishTex, foilTex, solarTex, sunTex } = useMemo(() => {
    // LatheGeometry UV space: X wraps around circumference (radial seams), Y spans center-to-rim (concentric ribs)
    const dt = makeProceduralTexture((ctx, w, h) => {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2.5;
      for (let y = 36; y < h; y += 52) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }, 256, 256);

    const ft = makeProceduralTexture((ctx, w, h) => {
      ctx.fillStyle = '#D99B26';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#925B0E';
      ctx.lineWidth = 3;
      for (let i = -w; i < w * 2; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.moveTo(i, h);
        ctx.lineTo(i + h, 0);
        ctx.stroke();
      }
    }, 256, 256);

    const st = makeProceduralTexture((ctx, w, h) => {
      ctx.fillStyle = '#14294A';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }, 256, 256);

    const sun = makeProceduralTexture((ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      grad.addColorStop(0, 'rgba(254, 249, 195, 1)');
      grad.addColorStop(0.35, 'rgba(250, 204, 21, 0.55)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }, 256, 256);

    return { dishTex: dt, foilTex: ft, solarTex: st, sunTex: sun };
  }, []);

  useEffect(
    () => () => {
      dishTex.dispose();
      foilTex.dispose();
      solarTex.dispose();
      sunTex.dispose();
    },
    [dishTex, foilTex, solarTex, sunTex]
  );

  // Exact quaternion-aligned tripod struts from concave dish perimeter to feed horn apex
  const tripodStruts = useMemo(() => {
    const apex = new THREE.Vector3(0, 0, 2.1);
    const up = new THREE.Vector3(0, 1, 0);
    return [0, 120, 240].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const base = new THREE.Vector3(Math.cos(rad) * 1.55, Math.sin(rad) * 1.55, 0.78);
      const mid = base.clone().add(apex).multiplyScalar(0.5);
      const dir = apex.clone().sub(base);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      const euler = new THREE.Euler().setFromQuaternion(quat);
      return {
        pos: [mid.x, mid.y, mid.z] as [number, number, number],
        rot: [euler.x, euler.y, euler.z] as [number, number, number],
        len,
      };
    });
  }, []);

  const pulseOffset = ((localFrame * 0.08) % 3.2) + 1.1;

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#09111E', position: 'relative', overflow: 'hidden' }}>
      <SafeThreeCanvas bgColor="#09111E" fogColor="#09111E" fogNear={22} fogFar={72}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[10, 12, 8]} intensity={1.5} color="#FFFBEB" />
        <directionalLight position={[-8, -3, -6]} intensity={0.75} color="#38BDF8" />

        <SplineCameraRig
          t={t}
          posPoints={[
            [-6.4, 2.9, 9.0],
            [0.4, 2.2, 6.4],
            [5.8, 2.7, 7.8],
          ]}
          lookPoints={[
            [0, 0.6, 0],
            [0, 0.7, 0],
            [0, 0.6, 0],
          ]}
        />

        <Starfield3D count={140} minRadius={20} maxRadius={56} frame={localFrame} />

        {/* Distant warm solar flare */}
        <sprite position={[-12, 7.5, -24]} scale={[12, 12, 1]}>
          <spriteMaterial map={sunTex} transparent depthWrite={false} />
        </sprite>

        {/* Planetary Horizon Terrain */}
        <ProceduralTerrain3D
          width={36}
          depth={30}
          segments={24}
          position={[0, -5.2, -4]}
          color="#162234"
          wireColor="#38BDF8"
          heightFn={(x, z) => Math.sin(x * 0.35) * Math.cos(z * 0.35) * 0.9 - (x * x) * 0.015}
        />

        {/* MULTI-PART ORBITAL RELAY SATELLITE ASSEMBLY */}
        <group position={[0, 0.75, 0]} rotation={[0.14, localFrame * 0.018 - 0.35, -0.08]}>
          {/* 1. Parabolic Dish + Radial Rib UV Texture */}
          <ParabolicDish
            radius={2.15}
            depth={0.62}
            position={[0, 0, 0.45]}
            rotation={[Math.PI / 2, 0, 0]}
            map={dishTex}
            backColor="#64748B"
            edgeColor="#0F172A"
          />

          {/* 2. Converging Tripod Feed Struts & Receiver Horn */}
          {tripodStruts.map((s, idx) => (
            <InkedCylinder
              key={idx}
              args={[0.042, 0.048, s.len, 8]}
              position={s.pos}
              rotation={s.rot}
              color="#94A3B8"
              edgeColor="#090D16"
            />
          ))}
          <InkedCylinder args={[0.26, 0.14, 0.35, 16]} position={[0, 0, 2.12]} rotation={[Math.PI / 2, 0, 0]} color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.45} />

          {/* 3. Layered Gold-Foil Spacecraft Bus */}
          <InkedCylinder args={[1.05, 1.05, 1.25, 10]} position={[0, 0, -0.45]} rotation={[Math.PI / 2, 0, 0]} map={foilTex} color="#F59E0B" edgeColor="#111111" />
          <InkedBox args={[1.3, 1.3, 0.25]} position={[0, 0, -0.45]} color="#334155" edgeColor="#090D16" />

          {/* 4. Twin Articulated Solar Wing Arrays */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 1.1, 0, -0.45]}>
              <InkedCylinder args={[0.07, 0.07, 0.75, 8]} position={[side * 0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#94A3B8" />
              <InkedBox args={[2.5, 1.15, 0.07]} position={[side * 1.95, 0, 0]} rotation={[0.25, 0, 0]} map={solarTex} color="#38BDF8" edgeColor="#0B1120" />
              <InkedBox args={[0.14, 1.22, 0.12]} position={[side * 0.7, 0, 0]} color="#475569" />
            </group>
          ))}

          {/* 5. Rear Telemetry Beacon Boom */}
          <InkedCylinder args={[0.1, 0.12, 1.4, 10]} position={[0, 0, -1.7]} rotation={[Math.PI / 2, 0, 0]} color="#475569" />
          <InkedBox args={[0.36, 0.36, 0.36]} position={[0, 0, -2.42]} color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.75} />

          {/* 6. Expanding Signal Pulse Toruses */}
          <OrbitRing3D radius={0.9 + pulseOffset * 0.45} tube={0.032} position={[0, 0, 2.2 + pulseOffset]} rotation={[0, 0, 0]} color="#38BDF8" opacity={Math.max(0.12, 1 - pulseOffset / 3.4)} />
          <OrbitRing3D radius={1.65} tube={0.025} position={[0, 0, 1.75]} rotation={[0, 0, 0]} color="#F5C43D" opacity={0.62} />
        </group>
      </SafeThreeCanvas>

      {/* Clean HUD telemetry framing well inside safe margins */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 68,
          backgroundColor: 'rgba(15, 23, 42, 0.82)',
          borderLeft: '6px solid #38BDF8',
          padding: '12px 22px',
          pointerEvents: 'none',
        }}
      >
        <div style={{ fontFamily: "'TechMono', monospace", fontWeight: 700, fontSize: 19, color: '#38BDF8', letterSpacing: '0.1em' }}>
          TARGETED 3D // MULTI-PART ASSEMBLY
        </div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 34, color: '#F8FAFC', letterSpacing: '0.04em' }}>
          PARABOLIC RELAY ARRAY
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 52,
          right: 68,
          backgroundColor: 'rgba(15, 23, 42, 0.84)',
          border: '2px solid #334155',
          borderRadius: 6,
          padding: '10px 20px',
          fontFamily: "'TechMono', monospace",
          fontWeight: 700,
          fontSize: 20,
          color: '#F5C43D',
          pointerEvents: 'none',
        }}
      >
        {`SWEEP: ${Math.round(t * 100)}% // INKED GEOMETRY`}
      </div>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
