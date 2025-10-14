import * as THREE from 'three';
// blockUtils.js - Helper functions and constants for Sawhorse blocks

export const ADJ = [
  // 0..7  = a1..a8
  // 8..11 = b1x..b4x
  // 12..15 = b1y..b4y
  // 16..19 = c1z..c4z
  // 20..23 = c1x..c4x
  // 24..27 = b1z..b4z
  // 28..31 = c1y..c4y
  // 32..35 = c5y..c8y
  // 36..39 = c5x..c8x
  // 40..43 = c5z..c8z
  [0,1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 0 (a1): a2,b1x,b1y,c1z,c1x,c1y
  [1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 1 (a2): a1,b2x,b2y,c2z,c2x,c1y
  [0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 2 (a3): a4,b3x,b1y,c3z,c1x
  [0,0,1,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 3 (a4): a3,b4x,b2y,c4z,c2x
  [0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0, 0,0,0,0,0,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 4 (a5): a6,b1x,b3y,c1z,c3x,c3y
  [0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1, 0,0,0,0,0,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 5 (a6): a5,b2x,b4y,c2z,c4x,c3y
  [0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 6 (a7): a8,b3x,b3y,c3z,c3x
  [0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 7 (a8): a7,b4x,b4y,c4z,c4x
  [1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 8 (b1x): a1,a5,b2x,c1z
  [0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 9 (b2x): a2,a6,b1x,c2z
  [0,0,1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 10 (b3x): a3,a7,b4x,c3z
  [0,0,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 11 (b4x): a4,a8,b3x,c4z
  [1,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 12 (b1y): a1,a3,c1x,b2y
  [0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 13 (b2y): a2,a4,c2x,b1y
  [0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 14 (b3y): a5,a7,c3x,b4y
  [0,0,0,0,0,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 15 (b4y): a6,a8,c4x,b3y
  [1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 16 (c1z): a1,a5,b1x,c1x,c3x
  [0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0,1, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 17 (c2z): a2,a6,b2x,c4z,c2x,c4x
  [0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 18 (c3z): a3,a7,b3x,c1x,c3x
  [0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 19 (c4z): a4,a8,b4x,c2z,c2x,c4x
  [1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 20 (c1x): a1,a3,b1y,c1z,c3z
  [0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 21 (c2x): a2,a4,b2y,c2z,c4z
  [0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 22 (c3x): a5,a7,b3y,c1z,c3z
  [0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 23 (c4x): a6,a8,b4y,c2z,c4z
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 24 (b1z): c1y
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 25 (b2z):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 26 (b3z): c3y
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 27 (b4z):
  [1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 1,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 1,0,1,0], // 28 (c1y): a1,a2,b1z,c5z,c7z
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 29 (c2y):
  [0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,1,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 1,0,1,0], // 30 (c3y): a5,a6,b3z,c5z,c7z
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 31 (c4y):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 32 (c5y):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 33 (c6y):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 34 (c7y):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 35 (c8y):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 36 (c5x):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 37 (c6x):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 38 (c7x):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 39 (c8x):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,1,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 40 (c5z): c1y,c3y
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 41 (c6z):
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,1,0,1,0, 0,0,0,0,0,0,0,0, 0,0,0,0], // 42 (c7z): c1y,c3y
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0]  // 43 (c8z):
];

// Add missing symmetric connections for the other side (c2y and c4y)
// c2y (29) ↔ a3 (2), a4 (3), b2z (25), c6z (41), c8z (43)
// c4y (31) ↔ a7 (6), a8 (7), b4z (27), c6z (41), c8z (43)
{
  const connect = (i, j) => {
    const a = Math.min(i, j);
    const b = Math.max(i, j);
    if (ADJ[a] && typeof ADJ[a][b] !== 'undefined') ADJ[a][b] = 1;
  };
  const disconnect = (i, j) => {
    const a = Math.min(i, j);
    const b = Math.max(i, j);
    if (ADJ[a] && typeof ADJ[a][b] !== 'undefined') ADJ[a][b] = 0;
  };
  // c2y connections
  connect(29, 2);
  connect(29, 3);
  connect(25, 29);
  connect(29, 41);
  connect(29, 43);
  // c4y connections
  connect(31, 6);
  connect(31, 7);
  connect(27, 31);
  connect(31, 41);
  connect(31, 43);
  // a-vertices to c*z passive vertices
  // a1 (0) ↔ c5z (40), a5 (4) ↔ c5z (40)
  connect(0, 40);
  connect(4, 40);
  // a2 (1) ↔ c7z (42), a6 (5) ↔ c7z (42)
  connect(1, 42);
  connect(5, 42);
  // a3 (2) ↔ c6z (41), a7 (6) ↔ c6z (41)
  connect(2, 41);
  connect(6, 41);
  // a4 (3) ↔ c8z (43), a8 (7) ↔ c8z (43)
  connect(3, 43);
  connect(7, 43);
  // c5x connections
  // c5x (36) ↔ a1 (0), a3 (2), b1y (12), c5y (32), c7y (34)
  connect(36, 0);
  connect(36, 2);
  connect(12, 36);
  connect(32, 36);
  connect(34, 36);
  // c7x connections
  // c7x (38) ↔ a2 (1), a4 (3), b2y (13), c5y (32), c7y (34)
  connect(38, 1);
  connect(38, 3);
  connect(38, 13);
  connect(38, 32);
  connect(38, 34);
  // c6x connections
  // c6x (37) ↔ a5 (4), a7 (6), b3y (14), c6y (33), c8y (35)
  connect(37, 4);
  connect(37, 6);
  connect(37, 14);
  connect(37, 33);
  connect(37, 35);
  // c8x connections
  // c8x (39) ↔ a6 (5), a8 (7), b4y (15), c6y (33), c8y (35)
  connect(39, 5);
  connect(39, 7);
  connect(39, 15);
  connect(39, 33);
  connect(39, 35);
  // c5y connections
  // c5y (32) ↔ a1 (0), a2 (1), b1z (24)
  connect(32, 0);
  connect(32, 1);
  connect(24, 32);
  // c7y connections
  // c7y (34) ↔ a3 (2), a4 (3), b2z (25)
  connect(34, 2);
  connect(34, 3);
  connect(25, 34);
  // c6y connections
  // c6y (33) ↔ a5 (4), a6 (5), b3z (26)
  connect(33, 4);
  connect(33, 5);
  connect(26, 33);
  // c8y connections
  // c8y (35) ↔ a7 (6), a8 (7), b4z (27)
  connect(35, 6);
  connect(35, 7);
  connect(27, 35);
  // remove b-b lateral edges
  // b1y (12) - b2y (13)
  disconnect(12, 13);
  // b3y (14) - b4y (15)
  disconnect(14, 15);
  // b1x (8) - b2x (9)
  disconnect(8, 9);
  // b3x (10) - b4x (11)
  disconnect(10, 11);
}

export function makeBlockVector(tx, h1x, h2x, h3x, h4x,
                                ty, h1y, h2y, h3y, h4y,
                                tz, h1z, h2z, h3z, h4z, d=0) {
  const hh1x = 1 - Math.sqrt(1 - h1x**2);
  const hh2x = 1 - Math.sqrt(1 - h2x**2);
  const hh3x = 1 - Math.sqrt(1 - h3x**2);
  const hh4x = 1 - Math.sqrt(1 - h4x**2);
  const hh1y = 1 - Math.sqrt(1 - h1y**2);
  const hh2y = 1 - Math.sqrt(1 - h2y**2);
  const hh3y = 1 - Math.sqrt(1 - h3y**2);
  const hh4y = 1 - Math.sqrt(1 - h4y**2);
  const hh1z = 1 - Math.sqrt(1 - h1z**2);
  const hh2z = 1 - Math.sqrt(1 - h2z**2);
  const hh3z = 1 - Math.sqrt(1 - h3z**2);
  const hh4z = 1 - Math.sqrt(1 - h4z**2);
  const avg_a1a2_fromx = ((1-2*tx*hh1x) + (1-2*tx*hh2x)) / 2; // for b1z
  const avg_a5a6_fromx = ((-1+2*tx*hh1x) + (-1+2*tx*hh2x)) / 2; // for b3z
  const avg_a3a4_fromx = ((1-2*tx*hh3x) + (1-2*tx*hh4x)) / 2; // for b2z
  const avg_a7a8_fromx = ((-1+2*tx*hh3x) + (-1+2*tx*hh4x)) / 2; // for b3z
  const avg_a1a2_fromy = ((1-2*ty*hh1y) + (1-2*ty*hh2y)) / 2; // for b1z
  const avg_a5a6_fromy = ((-1+2*ty*hh1x) + (-1+2*ty*hh2y)) / 2; // for b3z
  const avg_a3a4_fromy = ((1-2*ty*hh3x) + (1-2*ty*hh4y)) / 2; // for b2z
  const avg_a7a8_fromy = ((-1+2*ty*hh3y) + (-1+2*ty*hh4y)) / 2; // for b3z
  const avg_a1a3_fromx = ((1-2*tx*hh1x) + (1-2*tx*hh3x)) / 2; // for b1y
  const avg_a1a3_fromz = ((1-2*tz*hh1z) + (1-2*tz*hh2z)) / 2; // for b1y
  const avg_a2a4_fromx = ((1-2*tx*hh2x) + (1-2*tx*hh4x)) / 2; // for b2y
  const avg_a2a4_fromz = ((-1+2*tz*hh1z) + (-1+2*tz*hh2z)) / 2; // for b2y
  const avg_a5a7_fromx = ((-1+2*tx*hh1x) + (-1+2*tx*hh3x)) / 2; // for b3y
  const avg_a5a7_fromz = ((1-2*tz*hh3z) + (1-2*tz*hh4z)) / 2; // for b3y
  const avg_a6a8_fromx = ((-1+2*tx*hh2x) + (-1+2*tx*hh4x)) / 2; // for b4y
  const avg_a6a8_fromz = ((-1+2*tz*hh3z) + (-1+2*tz*hh4z)) / 2; // for b4y
  const avg_a1a5_fromy = ((1-2*ty*hh1y) + (1-2*ty*hh3y)) / 2; // for b1x
  const avg_a1a5_fromz = ((1-2*tz*hh1z) + (1-2*tz*hh3z)) / 2; // for b1x
  const avg_a2a6_fromy = ((1-2*ty*hh2y) + (1-2*ty*hh4y)) / 2; // for b2x
  const avg_a2a6_fromz = ((-1+2*tz*hh1z) + (-1+2*tz*hh3z)) / 2; // for b2x
  const avg_a3a7_fromy = ((-1+2*ty*hh1y) + (-1+2*ty*hh3y)) / 2; // for b3x
  const avg_a3a7_fromz = ((1-2*tz*hh2z) + (1-2*tz*hh4z)) / 2; // for b3x
  const avg_a4a8_fromy = ((-1+2*ty*hh2y) + (-1+2*ty*hh4y)) / 2; // for b4x
  const avg_a4a8_fromz = ((-1+2*tz*hh2z) + (-1+2*ty*hh4z)) / 2; // for b4x

  const c1z_xvalue = 1-Math.sqrt(Math.abs((2*tx*hh1x)*(-1+tx) - (h1x**2)*(tx**2)));
  const c2z_xvalue = -1+Math.sqrt(Math.abs((2*tx*hh2x)*(-1+tx) - (h2x**2)*(tx**2)));
  const c3z_xvalue = 1-Math.sqrt(Math.abs((2*tx*hh3x)*(-1+tx) - (h3x**2)*(tx**2)));
  const c4z_xvalue = -1+Math.sqrt(Math.abs((2*tx*hh4x)*(-1+tx) - (h4x**2)*(tx**2)));
  const c1x_xvalue = 1-Math.sqrt(Math.abs((2*ty*hh1y)*(-1+ty) - (h1y**2)*(ty**2)));
  const c2x_xvalue = -1+Math.sqrt(Math.abs((2*ty*hh2y)*(-1+ty) - (h2y**2)*(ty**2)));
  const c3x_xvalue = 1-Math.sqrt(Math.abs((2*ty*hh3y)*(-1+ty) - (h3y**2)*(ty**2)));
  const c4x_xvalue = -1+Math.sqrt(Math.abs((2*ty*hh4y)*(-1+ty) - (h4y**2)*(ty**2)));
  const avg_xvalue_c1zc3z = (c1z_xvalue + c3z_xvalue) / 2;
  const avg_xvalue_c2zc4z = (c2z_xvalue + c4z_xvalue) / 2;
  const avg_xvalue_c1xc3x = (c1x_xvalue + c3x_xvalue) / 2;
  const avg_xvalue_c2xc4x = (c2x_xvalue + c4x_xvalue) / 2;
  // rho values between b and c, based on the tx contribution
  const rho_c1xb1y_fromtx = Math.acos((1-avg_xvalue_c1zc3z)); // vertical rho (along center z axis)
  const rho_c3xb3y_fromtx = Math.acos((1-avg_xvalue_c1zc3z)); // vertical rho (along center z axis)
  const rho_c2xb2y_fromtx = Math.acos((-1-avg_xvalue_c2zc4z)); // vertical rho (along center z axis)
  const rho_c4xb4y_fromtx = Math.acos((-1-avg_xvalue_c2zc4z)); // vertical rho (along center z axis)
  const rho_c1zb1x_fromtx = Math.acos((1-avg_xvalue_c1xc3x)); // horizontal rho (along center y axis)
  const rho_c3zb3x_fromtx = Math.acos((1-avg_xvalue_c1xc3x)); // horizontal rho (along center y axis)
  const rho_c2zb2x_fromtx = Math.acos((-1-avg_xvalue_c2xc4x)); // horizontal rho (along center y axis)
  const rho_c4zb4x_fromtx = Math.acos((-1-avg_xvalue_c2xc4x)); // horizontal rho (along center y axis)
  // rho values between b and c, based on the tz contribution
  const rho_c1xb1y_fromtz = Math.asin((avg_a1a5_fromz-1)/2) + Math.asin((avg_a3a7_fromz-1)/2);  // vertical rho (along center z axis)
  const rho_c3xb3y_fromtz = Math.asin((avg_a1a5_fromz-1)/2) + Math.asin((avg_a3a7_fromz-1)/2);  // vertical rho (along center z axis)
  const rho_c2xb2y_fromtz = Math.asin((avg_a2a6_fromz+1)/2) + Math.asin((avg_a4a8_fromz+1)/2);  // vertical rho (along center z axis)
  const rho_c4xb4y_fromtz = Math.asin((avg_a2a6_fromz+1)/2) + Math.asin((avg_a4a8_fromz+1)/2);  // vertical rho (along center z axis)
  const rho_c1zb1x_fromtz = (Math.acos((avg_a1a3_fromz-1)/2) + Math.acos((avg_a5a7_fromz-1)/2))/2; // horizontal rho (along center y axis)
  const rho_c3zb3x_fromtz = (Math.acos((avg_a1a3_fromz-1)/2) + Math.acos((avg_a5a7_fromz-1)/2))/2; // horizontal rho (along center y axis)
  const rho_c2zb2x_fromtz = (Math.acos((avg_a2a4_fromz+1)/2) + Math.acos((avg_a6a8_fromz+1)/2))/2; // horizontal rho (along center y axis)
  const rho_c4zb4x_fromtz = (Math.acos((avg_a2a4_fromz+1)/2) + Math.acos((avg_a6a8_fromz+1)/2))/2; // horizontal rho (along center y axis)
  // the actual vertex locations
  const a1 = [ 1-2*tz*hh1z,  1-2*ty*hh1y,  1-2*tx*hh1x];
  const a2 = [-1+2*tz*hh1z,  1-2*ty*hh2y,  1-2*tx*hh2x];
  const a3 = [ 1-2*tz*hh2z, -1+2*ty*hh1y,  1-2*tx*hh3x];
  const a4 = [-1+2*tz*hh2z, -1+2*ty*hh2y,  1-2*tx*hh4x];
  const a5 = [ 1-2*tz*hh3z,  1-2*ty*hh3y, -1+2*tx*hh1x];
  const a6 = [-1+2*tz*hh3z,  1-2*ty*hh4y, -1+2*tx*hh2x];
  const a7 = [ 1-2*tz*hh4z, -1+2*ty*hh3y, -1+2*tx*hh3x];
  const a8 = [-1+2*tz*hh4z, -1+2*ty*hh4y, -1+2*tx*hh4x];
  const c1z = [c1z_xvalue - h1x*Math.cos(rho_c1zb1x_fromtx) + (avg_a1a5_fromz-1)+h1x*(Math.sin(rho_c1zb1x_fromtz)-1), avg_a1a5_fromy-h1x*Math.sin(rho_c1zb1x_fromtx), 0];
  const c2z = [c2z_xvalue - h2x*Math.cos(rho_c2zb2x_fromtx) + (avg_a2a6_fromz+1)+h2x*(Math.sin(rho_c2zb2x_fromtz)-1), avg_a2a6_fromy-h2x*Math.sin(rho_c2zb2x_fromtx), 0];
  const c3z = [c3z_xvalue- h3x*Math.cos(rho_c3zb3x_fromtx) + (avg_a3a7_fromz-1)-h3x*(Math.sin(rho_c3zb3x_fromtz)-1), avg_a3a7_fromy+h3x*Math.sin(rho_c3zb3x_fromtx), 0];
  const c4z =      [c4z_xvalue - h4x*Math.cos(rho_c4zb4x_fromtx) + (avg_a4a8_fromz+1)-h4x*(Math.sin(rho_c4zb4x_fromtz)-1), avg_a4a8_fromy+h4x*Math.sin(rho_c4zb4x_fromtx), 0];
  const c1x = [c1x_xvalue - h1y*Math.cos(rho_c1xb1y_fromtx) + (avg_a1a3_fromz-1)-h1y*Math.sin(rho_c1xb1y_fromtz), 0, avg_a1a3_fromx-h1y*Math.sin(rho_c1xb1y_fromtx)];
  const c2x = [c2x_xvalue - h2y*Math.cos(rho_c2xb2y_fromtx) + (avg_a2a4_fromz+1)-h2y*Math.sin(rho_c2xb2y_fromtz), 0, avg_a2a4_fromx-h2y*Math.sin(rho_c2xb2y_fromtx)];
  const c3x = [c3x_xvalue - h3y*Math.cos(rho_c3xb3y_fromtx) + (avg_a5a7_fromz-1)+h3y*Math.sin(rho_c3xb3y_fromtz), 0, avg_a5a7_fromx+h3y*Math.sin(rho_c3xb3y_fromtx)];
  const c4x = [c4x_xvalue - h4y*Math.cos(rho_c4xb4y_fromtx)+ (avg_a6a8_fromz+1)+h4y*Math.sin(rho_c4xb4y_fromtz), 0, avg_a6a8_fromx+h4y*Math.sin(rho_c4xb4y_fromtx)];
  const b1x = [avg_a1a5_fromz, (avg_a1a5_fromy-h1x)+Math.sqrt(h1x**2*(1-tx**2) - 2*tx*hh1x*(1-tx)), 0];
  const b2x = [avg_a2a6_fromz, (avg_a2a6_fromy-h2x)+Math.sqrt(h2x**2*(1-tx**2) - 2*tx*hh2x*(1-tx)), 0];
  const b3x = [avg_a3a7_fromz, (avg_a3a7_fromy+h3x)-Math.sqrt(h3x**2*(1-tx**2) - 2*tx*hh3x*(1-tx)), 0];
  const b4x = [avg_a4a8_fromz, (avg_a4a8_fromy+h4x)-Math.sqrt(h4x**2*(1-tx**2) - 2*tx*hh4x*(1-tx)), 0];
  const b1y = [avg_a1a3_fromz, 0, (avg_a1a3_fromx-h1y)+Math.sqrt(h1y**2*(1-ty**2) - 2*ty*hh1y*(1-ty))]; // connected to a1 and a3
  const b2y = [avg_a2a4_fromz, 0, (avg_a2a4_fromx-h2y)+Math.sqrt(h2y**2*(1-ty**2) - 2*ty*hh2y*(1-ty))]; // connected to a2 and a4
  const b3y = [avg_a5a7_fromz, 0, (avg_a5a7_fromx+h3y)-Math.sqrt(h3y**2*(1-ty**2) - 2*ty*hh3y*(1-ty))]; // connected to a5 and a7
  const b4y = [avg_a6a8_fromz, 0, (avg_a6a8_fromx+h4y)-Math.sqrt(h4y**2*(1-ty**2) - 2*ty*hh4y*(1-ty))]; // connected to a6 and a8
  // vertices added for the z direction
  const b1z = [0, avg_a1a2_fromy, (avg_a1a2_fromx-h1z) + Math.sqrt(h1z**2*(1-tz**2) - 2*tz*hh1z*(1-tz))];
  const b2z = [0, avg_a5a6_fromy, (avg_a3a4_fromx-h2z) + Math.sqrt(h2z**2*(1-tz**2) - 2*tz*hh2z*(1-tz))];
  const b3z = [0, avg_a3a4_fromy, (avg_a5a6_fromx+h3z) - Math.sqrt(h3z**2*(1-tz**2) - 2*tz*hh3z*(1-tz))];
  const b4z = [0, avg_a7a8_fromy, (avg_a7a8_fromx+h4z)-Math.sqrt(h4z**2*(1-tz**2) - 2*tz*hh4z*(1-tz))];
  // all the z direction c vertices
  // driven vertices
  const c1y = [0,avg_a1a2_fromy,(avg_a1a2_fromx-h1z) + Math.sqrt(h1z**2*(1-tz**2) - 2*tz*hh1z*(1-tz))-h1z];
  const c2y = [0,avg_a5a6_fromy,-((avg_a5a6_fromx+h3z) - Math.sqrt(h3z**2*(1-tz**2) - 2*tz*hh3z*(1-tz)))-h2z];
  const c3y = [0,avg_a3a4_fromy,(avg_a5a6_fromx+h3z) - Math.sqrt(h3z**2*(1-tz**2) - 2*tz*hh3z*(1-tz))+h3z];
  const c4y = [0,avg_a7a8_fromy,(avg_a7a8_fromx+h4z)-Math.sqrt(h4z**2*(1-tz**2) - 2*tz*hh4z*(1-tz))+h4z];
  // passive vertices
  const c5y = [0,avg_a1a2_fromy-h1z,(avg_a1a2_fromx-h1z) + Math.sqrt(h1z**2*(1-tz**2) - 2*tz*hh1z*(1-tz))];
  const c6y = [0,avg_a3a4_fromy-h3z,(avg_a5a6_fromx+h3z) - Math.sqrt(h3z**2*(1-tz**2) - 2*tz*hh3z*(1-tz))];
  const c7y = [0,avg_a5a6_fromy+h2z,(avg_a3a4_fromx-h2z) + Math.sqrt(h2z**2*(1-tz**2) - 2*tz*hh2z*(1-tz))];
  const c8y = [0,avg_a7a8_fromy+h4z,(avg_a7a8_fromx+h4z)-Math.sqrt(h4z**2*(1-tz**2) - 2*tz*hh4z*(1-tz))];
  const c5x = [1-h1y,0,(avg_a1a3_fromx-h1y)+Math.sqrt(h1y**2*(1-ty**2) - 2*ty*hh1y*(1-ty))];
  const c6x = [1-h3y,0,(avg_a5a7_fromx+h3y)-Math.sqrt(h3y**2*(1-ty**2) - 2*ty*hh3y*(1-ty))];
  const c7x = [-1+h2z,0,(avg_a2a4_fromx-h2y)+Math.sqrt(h2y**2*(1-ty**2) - 2*ty*hh2y*(1-ty))];
  const c8x = [-1+h4z,0,(avg_a6a8_fromx+h4y)-Math.sqrt(h4y**2*(1-ty**2) - 2*ty*hh4y*(1-ty))];
  const c5z = [avg_a1a5_fromz-h1x,(avg_a1a5_fromy-h1x)+Math.sqrt(h1x**2*(1-tx**2) - 2*tx*hh1x*(1-tx)),0];
  const c6z = [avg_a3a7_fromz-h3x,(avg_a3a7_fromy+h3x)-Math.sqrt(h3x**2*(1-tx**2) - 2*tx*hh3x*(1-tx)),0];
  const c7z = [avg_a2a6_fromz+h2x,(avg_a2a6_fromy-h2x)+Math.sqrt(h2x**2*(1-tx**2) - 2*tx*hh2x*(1-tx)),0];
  const c8z = [avg_a4a8_fromz+h4z,(avg_a4a8_fromy+h4x)-Math.sqrt(h4x**2*(1-tx**2) - 2*tx*hh4x*(1-tx)),0];
  const vertices = [a1,a2,a3,a4,a5,a6,a7,a8,b1x,b2x,b3x,b4x,b1y,b2y,b3y,b4y,
          c1z,c2z,c3z,c4z,c1x,c2x,c3x,c4x,
          b1z, b2z, b3z, b4z, c1y, c2y, c3y, c4y, // driven z direction vertices
          c5y, c6y, c7y, c8y, c5x, c6x, c7x, c8x, c5z, c6z, c7z, c8z]; // passive vertices
  // Expose computed value for UI/debug consumption without reconstructing the equation elsewhere
  vertices.display_this = avg_a3a4_fromy;
  return vertices;
}

export function makeAntiBlockVector(t, h1, h2, h3, h4, d=0, minZ) {
  const maxZ1 = Math.sqrt((minZ)**2 + h1**2);
  const maxZ2 = Math.sqrt((minZ)**2 + h2**2);
  const maxZ3 = Math.sqrt((minZ)**2 + h3**2);
  const maxZ4 = Math.sqrt((minZ)**2 + h4**2);

  const hh1 = 0.5 * (1 - (minZ/maxZ1));
  const hh2 = 0.5 * (1 - (minZ/maxZ2));
  const hh3 = 0.5 * (1 - (minZ/maxZ3));
  const hh4 = 0.5 * (1 - (minZ/maxZ4));
  const a1 = [ 1,  1,  maxZ1*(1-2*t*hh1)];
  const a2 = [-1,  1,  maxZ2*(1-2*t*hh2)];
  const a3 = [ 1, -1,  maxZ3*(1-2*t*hh3)];
  const a4 = [-1, -1,  maxZ4*(1-2*t*hh4)];
  const a5 = [ 1,  1, maxZ1*(-1+2*t*hh1)];
  const a6 = [-1,  1, maxZ2*(-1+2*t*hh2)];
  const a7 = [ 1, -1, maxZ3*(-1+2*t*hh3)];
  const a8 = [-1, -1, maxZ4*(-1+2*t*hh4)];
  const c1 = [1-Math.sqrt(Math.abs((2*t*hh1)*(-1+t) - (h1**2)*(t**2))), 1-h1, 0];
  const c2 = [-1+Math.sqrt(Math.abs((2*t*hh2)*(-1+t) - (h2**2)*(t**2))), 1-h2, 0];
  const c3 = [1-Math.sqrt(Math.abs((2*t*hh3)*(-1+t) - (h3**2)*(t**2))), -1+h3, 0];
  const c4 = [-1+Math.sqrt(Math.abs((2*t*hh4)*(-1+t) - (h4**2)*(t**2))), -1+h4, 0];
  const b1 = [1, (1-h1)+Math.sqrt(h1**2*(1-t**2) - 2*t*hh1*(1-t)), 0];
  const b2 = [-1, (1-h2)+Math.sqrt(h2**2*(1-t**2) - 2*t*hh2*(1-t)), 0];
  const b3 = [1, (-1+h3)-Math.sqrt(h3**2*(1-t**2) - 2*t*hh3*(1-t)), 0];
  const b4 = [-1, (-1+h4)-Math.sqrt(h4**2*(1-t**2) - 2*t*hh4*(1-t)), 0];
  return [a1,a2,a3,a4,a5,a6,a7,a8,b1,b2,b3,b4,c1,c2,c3,c4];
}

export function translateVertices(vertices, x, y, z) {
  return vertices.map(([vx,vy,vz]) => [vx+x, vy+y, vz+z]);
}

export function getTopCentroid(vertices) {
  let x=0, y=0, z=0;
  for (let i=0; i<4; ++i) {
    x += vertices[i][0];
    y += vertices[i][1];
    z += vertices[i][2];
  }
  return [x/4, y/4, z/4];
}

export function getBottomCentroid(vertices) {
  let x=0, y=0, z=0;
  for (let i=4; i<8; ++i) { // Bottom face vertices are indices 4-7
    x += vertices[i][0];
    y += vertices[i][1];
    z += vertices[i][2];
  }
  return [x/4, y/4, z/4];
}

export function getTopNormal(vertices) {
  const v1 = vertices[0], v2 = vertices[1], v3 = vertices[2];
  const a = [v2[0]-v1[0], v2[1]-v1[1], v2[2]-v1[2]];
  const b = [v3[0]-v1[0], v3[1]-v1[1], v3[2]-v1[2]];
  return [
    a[1]*b[2] - a[2]*b[1],
    a[2]*b[0] - a[0]*b[2],
    a[0]*b[1] - a[1]*b[0]
  ];
}

export function createBlockWireframe(vertices, color=0x3366ff) {
  const points = [];
  const n = Math.min(ADJ.length, vertices.length);
  for (let i=0; i<n; ++i) {
    for (let j=i+1; j<n; ++j) {
      if (ADJ[i][j]) {
        points.push(new THREE.Vector3(...vertices[i]));
        points.push(new THREE.Vector3(...vertices[j]));
      }
    }
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, linewidth: 2 }));
}

export function createArrow(origin, dir, color) {
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(...dir).normalize(), new THREE.Vector3(...origin), 1.5, color, 0.3, 0.2);
  return arrow;
}

export function createBlockFaces(vertices, color=0x3366ff, opacity=0.5) {
  // Define the faces based on the adjacency matrix and vertex indices
  // These face definitions are based on the MATLAB code patterns I found
  const faces = [
    // Front face (vertices 1,3,15,13)
    [4, 8, 16],
    [0, 8, 16],
    [2, 10, 18],
    [6, 10, 18],
    // Back face (vertices 2,4,16,14)
    [5, 9, 17],
    [1, 9, 17],
    [3, 11, 19],
    [7, 11, 19],
    // Right face (vertices 5,6,10,9)
    [4, 5, 9, 8],
    [0, 1, 9, 8],
    // Left face (vertices 7,8,12,11)
    [6, 7, 11, 10],
    [2, 3, 11, 10],
    // Mid-plane quads
    [20, 18, 22, 16], // c1x, c3z, c3x, c1z
    [21, 19, 23, 17]  // c2x, c4z, c4x, c2z
  ];

  // Auto-add all triangular faces implied by the adjacency graph (i.e., every 3-clique)
  // without duplicating triangles already specified above. Quads are left as-is.
  const n = Math.min(ADJ.length, vertices.length);
  const edge = (i, j) => {
    const a = Math.min(i, j);
    const b = Math.max(i, j);
    return !!(ADJ[a] && ADJ[a][b]);
  };
  const triKey = (i, j, k) => {
    const s = [i, j, k].sort((a, b) => a - b);
    return `${s[0]}-${s[1]}-${s[2]}`;
  };
  const existingTriKeys = new Set();
  for (const f of faces) {
    if (f.length === 3) {
      existingTriKeys.add(triKey(f[0], f[1], f[2]));
    } else if (f.length === 4) {
      // Note: we intentionally do NOT reserve the triangulations of quads here,
      // because the adjacency typically does not include those diagonals.
    }
  }
  const autoTriangles = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!edge(i, j)) continue;
      for (let k = j + 1; k < n; k++) {
        if (!edge(i, k) || !edge(j, k)) continue;
        const key = triKey(i, j, k);
        if (!existingTriKeys.has(key)) {
          existingTriKeys.add(key);
          autoTriangles.push([i, j, k]);
        }
      }
    }
  }
  if (autoTriangles.length) faces.push(...autoTriangles);

  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const indices = [];

  // Create vertices and indices for all faces
  let vertexIndex = 0;
  faces.forEach(face => {
    if (face.length === 3) {
      // Triangle
      face.forEach(vertexIdx => {
        positions.push(...vertices[vertexIdx]);
      });
      indices.push(vertexIndex, vertexIndex + 1, vertexIndex + 2);
      vertexIndex += 3;
    } else if (face.length === 4) {
      // Quad - triangulate into two triangles
      face.forEach(vertexIdx => {
        positions.push(...vertices[vertexIdx]);
      });
      indices.push(vertexIndex, vertexIndex + 1, vertexIndex + 2);
      indices.push(vertexIndex, vertexIndex + 2, vertexIndex + 3);
      vertexIndex += 4;
    }
  });

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: opacity,
    side: THREE.DoubleSide
  });

  return new THREE.Mesh(geometry, material);
} 