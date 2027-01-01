// The plan of the invented house: a mid-century family home. Nothing here is measured from a real one.
const R = (id, name, pts) => ({ id, name, pts: pts.length === 4 && !Array.isArray(pts[0]) ? [[pts[0], pts[1]], [pts[2], pts[1]], [pts[2], pts[3]], [pts[0], pts[3]]] : pts });
const floors = [
  { id: 'below', level: 0, ceiling: 7.9, rooms: [
    R('cellar', 'Cellar', [[15.6, 13], [32, 13], [32, 32], [12, 32], [12, 29.2], [15.6, 29.2]]), R('cellar_stair', 'Cellar Stairs', [12, 17, 15.6, 29.2]), R('laundry', 'Laundry Room', [12, 0, 32, 13])] },
  { id: 'ground', level: 9, ceiling: 18.4, rooms: [
    R('living', 'Living Room', [0, 0, 18, 17]), R('dining', 'Dining Room', [18, 0, 32, 12]), R('kitchen', 'Kitchen', [32, 0, 46, 13]),
    R('hall', 'Entrance Hall', [[18, 12], [32, 12], [32, 32], [12, 32], [12, 17], [18, 17]]), R('study', 'Study', [0, 17, 12, 32]), R('garage', 'Garage', [32, 13, 46, 32])] },
  { id: 'upper', level: 20, ceiling: 29, rooms: [
    R('parents', "Parents' Room", [0, 0, 16, 13]), R('kids', "Kids' Room", [16, 0, 32, 13]), R('landing', 'Upper Hall', [12, 13, 23, 32]), R('bathroom', 'Bathroom', [0, 13, 12, 21.5]), R('sewing', 'Sewing Room', [0, 21.5, 12, 32]), R('sister', "Sister's Room", [23, 13, 32, 32])] },
  { id: 'attic', level: 30.5, ceiling: 41.3, rooms: [
    R('attic_back', 'Back Attic', [4, 0, 28, 9]), R('attic_mid', 'Middle Attic', [4, 9, 28, 17.6]), R('attic_front', 'Front Attic', [4, 17.6, 28, 32])] }
];
// every way through a wall. ax 'x': the wall runs along x and stands at y = at; 'y': it runs along y and stands at x = at. a to b: the opening, lo to hi: its height above that floor
// kind: door (a leaf on hinges), arch (an open way), window (glass), roller (the garage door)
const O = (floor, kind, ax, at, a, b, hi, o = {}) => ({ floor, kind, ax, at, a, b, lo: 0, hi, ...o });
const openings = [
  O('ground', 'arch', 'y', 18, 12.7, 16.3, 7.8), O('ground', 'arch', 'y', 18, 4, 9, 7.8),
  O('ground', 'door', 'x', 12, 23.4, 26.6, 7.2, { id: 'dining_door', hinge: 'from', into: [0, -1] }), O('ground', 'door', 'y', 32, 8.6, 11.8, 7.2, { id: 'kitchen_door', hinge: 'to', into: [1, 0], look: 'half' }),
  O('ground', 'door', 'x', 13, 41.6, 44.8, 7.2, { id: 'garage_kitchen', hinge: 'to', into: [0, 1] }), O('ground', 'door', 'y', 32, 14.2, 17.4, 7.2, { id: 'garage_hall', hinge: 'from', into: [1, 0] }),
  O('ground', 'door', 'x', 17, 7.8, 11, 7.2, { id: 'study_door', hinge: 'to', into: [0, 1] }), O('ground', 'door', 'y', 15.6, 17.45, 20.25, 6.7, { id: 'cellar_door', hinge: 'from', into: [1, 0], free: true, paint: '#8a5a35' }),
  O('ground', 'door', 'x', 32, 18.9, 22.3, 7.3, { id: 'front', hinge: 'from', into: [0, -1], look: 'lights', paint: '#b5452f', out: true }), O('ground', 'roller', 'x', 32, 34.6, 43.4, 7.7, { id: 'garage_door', out: true }),
  O('ground', 'door', 'x', 0, 41, 44.2, 7.2, { id: 'back', hinge: 'to', into: [0, 1], look: 'half', paint: '#4f7f86', out: true }),
  O('ground', 'window', 'x', 0, 3.6, 13.2, 7.6, { lo: 1.5 }), O('ground', 'window', 'y', 0, 3.4, 8.2, 7.6, { lo: 2.6 }), O('ground', 'window', 'x', 0, 21.4, 28.6, 7.6, { lo: 2.4 }), O('ground', 'window', 'x', 0, 33.8, 39, 7.6, { lo: 3.6 }), O('ground', 'window', 'y', 46, 4, 9, 7.6, { lo: 3.6 }),
  O('ground', 'window', 'y', 0, 22, 27, 7.6, { lo: 2.6 }), O('ground', 'window', 'x', 32, 3.2, 8.8, 7.6, { lo: 2.6 }), O('ground', 'window', 'x', 32, 25, 29.8, 7.6, { lo: 2.6 }), O('ground', 'window', 'y', 46, 26.3, 30.7, 7.4, { lo: 4.2 }),
  O('below', 'door', 'x', 13, 21, 24.2, 7.1, { id: 'laundry_door', hinge: 'from', into: [0, -1], paint: '#7d8f86' }), O('below', 'door', 'x', 0, 26.6, 29.8, 7.1, { id: 'area', hinge: 'from', into: [0, 1], look: 'half', paint: '#4f7f86', out: true }),
  O('below', 'arch', 'y', 15.6, 25.2, 28.6, 7.3, { bare: true }), O('below', 'arch', 'x', 29.2, 12.3, 15.3, 7.5, { bare: true }),
  O('upper', 'door', 'x', 13, 12.5, 15.5, 7.2, { id: 'parents_door', hinge: 'from', into: [0, -1] }), O('upper', 'door', 'x', 13, 17.2, 20.2, 7.2, { id: 'kids_door', hinge: 'from', into: [0, -1] }),
  O('upper', 'door', 'y', 12, 13.5, 16.5, 7.2, { id: 'bath_door', hinge: 'from', into: [-1, 0] }), O('upper', 'door', 'y', 23, 13.6, 16.8, 7.2, { id: 'sister_door', hinge: 'from', into: [1, 0] }), O('upper', 'door', 'y', 12, 28.5, 31.5, 7.2, { id: 'sewing_door', hinge: 'to', into: [-1, 0] }),
  O('upper', 'window', 'x', 0, 4, 11, 7.4, { lo: 2.6 }), O('upper', 'window', 'x', 0, 20.6, 27.6, 7.4, { lo: 2.6 }), O('upper', 'window', 'y', 0, 4, 8.4, 7.4, { lo: 2.8 }), O('upper', 'window', 'y', 32, 4, 8.6, 7.4, { lo: 2.8 }), O('upper', 'window', 'y', 0, 15.4, 19.6, 7.4, { lo: 4.3 }),
  O('upper', 'window', 'y', 0, 25, 29, 7.4, { lo: 2.8 }), O('upper', 'window', 'x', 32, 3.4, 8.8, 7.4, { lo: 2.6 }), O('upper', 'window', 'x', 32, 16, 20, 7.4, { lo: 2.6 }), O('upper', 'window', 'x', 32, 25, 30, 7.4, { lo: 2.6 }), O('upper', 'window', 'y', 32, 19.5, 25, 7.4, { lo: 2.6 }),
  O('attic', 'window', 'x', 0, 13.2, 18.8, 6.4, { lo: 2.2 }), O('attic', 'window', 'x', 32, 13.2, 18.8, 6.4, { lo: 2.2 }),
  O('attic', 'arch', 'x', 9, 11.3, 20.7, 6.6), O('attic', 'arch', 'x', 17.6, 10.4, 14.6, 6), O('attic', 'arch', 'x', 17.6, 18.9, 22.95, 4.9)
];
// stairs: they climb towards smaller y. wells: the holes in the floors above them
const stairs = { main: { x0: 12.24, x1: 15.38, y0: 17.25, y1: 28.45, z0: 9, z1: 20, n: 15 }, attic: { x0: 19.5, x1: 22.8, y0: 18.1, y1: 28.9, z0: 20, z1: 30.5, n: 14 }, cellar: { x0: 12.24, x1: 15.38, y0: 20.4, y1: 29.2, z0: 0, z1: 9, n: 12 } };
const wells = { upper: [12.2, 17.25, 15.6, 28.45], attic: [19.3, 18.1, 22.9, 28.9], ground: [12.2, 20.4, 15.39, 27.6] };
const ridge = x => 41.2 - .72 * Math.abs(x - 16); // the underside of the roof
module.exports = { floors, openings, stairs, wells, ridge };
