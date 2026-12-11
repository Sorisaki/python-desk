// Original, decorative book-cover drawings. The unit title supplies the accessible name.
const diagrams = {
  flow: '<path d="M12 50h10m25 0h7m36 0h14m26 0h6"/><rect x="22" y="37" width="25" height="26" rx="3"/><path d="m72 32 18 18-18 18-18-18z"/><circle cx="117" cy="50" r="13"/>',
  modules: '<rect x="51" y="14" width="42" height="23" rx="4"/><path d="M72 37v14M30 62V51h84v11"/><rect x="16" y="62" width="28" height="23" rx="3"/><rect x="100" y="62" width="28" height="23" rx="3"/>',
  records: '<rect x="24" y="29" width="76" height="45" rx="3"/><path d="M24 43h76M24 58h76M46 29v45M32 22h76v46m-67-53h76v46"/>',
  combine: '<path d="M20 27h32l26 23h45M20 74h32l26-24"/><circle cx="20" cy="27" r="7"/><circle cx="20" cy="74" r="7"/><rect x="104" y="37" width="26" height="26" rx="3"/>',
  sort: '<path d="M17 80h110"/><path d="M25 77V62h15v15m9 0V46h15v31m9 0V30h15v47m9 0V16h15v61"/>',
  graph: '<path d="m24 65 40-39 47 12 9 39-60-9-36-3m40-39-4 42 51-30"/>'+[[24,65],[64,26],[111,38],[120,77],[60,68]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7"/>').join(''),
  vectors: '<path d="M20 79h110M32 87V12m0 67 41-48m-12 2 12-2-1 12M32 79l78-30m-12-2 12 2-7 10"/>',
  motion: '<path d="M16 77h111M25 86V15M26 70q28-2 45-18t44-34"/><circle cx="45" cy="66" r="4"/><circle cx="74" cy="49" r="4"/><circle cx="108" cy="23" r="4"/>',
  force: '<rect x="54" y="46" width="35" height="27" rx="2"/><path d="M24 74h96M72 46V18m-7 8 7-8 7 8M89 59h28m-8-6 8 6-8 6"/>',
  balance: '<path d="m58 78 14-25 14 25zM16 50h111M29 19v25m-6-8 6 8 6-8m68-17v25m-6-8 6 8 6-8"/>',
  wave: '<path stroke-dasharray="3 5" d="M12 50h120"/><path d="M12 50q15-51 30 0t30 0 30 0 30 0"/>',
  states: '<circle cx="40" cy="50" r="16"/><circle cx="104" cy="50" r="16"/><circle cx="104" cy="50" r="11"/><path d="M14 50h10M55 42q17-14 34 0m-7-6 7 6-9 2M89 58q-17 14-34 0m7 6-7-6 9-2M30 35q10-20 20 0m-4-7 4 7-7-2"/>',
  circuit: '<path d="M24 50V26h32l4-7 7 14 7-14 7 14 5-7h33v47H75m-8 0H24V50m43 14v19m8-15v11"/>',
  squares: '<rect x="24" y="22" width="96" height="64" rx="2"/><path d="M88 22v64M88 54h32"/>',
  checksum: '<rect x="14" y="30" width="84" height="20" rx="2"/><path d="M35 30v20M56 30v20M77 30v20"/><rect x="106" y="30" width="24" height="20" rx="2"/><path d="M14 70h84m-84 0 6-5m-6 5 6 5M118 50v20H98"/>',
  field: '<path d="M20 22q59 43 104 0M20 50h104M20 78q59-43 104 0m-14-62 14 6-7 13m-13 9 11 6-11 6"/>'
}
const units = {
  fundamentals:'flow','cpp-fundamentals':'flow',programs:'modules','cpp-programs':'modules',
  'python-bridge-unit':'records','cpp-bridge-unit':'records','python-practical-unit':'modules','cpp-practical-unit':'sort',
  'python-combine-unit':'combine','python-algorithms-unit':'sort','python-structures-unit':'graph',
  'math-unit-linear':'vectors','math-unit-calculus':'motion','math-unit-discrete':'states','math-unit-number-theory':'squares','math-unit-physics-maths':'motion','physics-motion-unit':'motion','physics-forces-unit':'force',
  'physics-conservation-unit':'motion','physics-equilibrium-unit':'balance','physics-rigid-bodies-unit':'balance','physics-wave-motion-unit':'wave','physics-oscillators-unit':'wave',
  'physics-wave-interference-unit':'wave','physics-circuits-unit':'circuit','physics-electric-fields-unit':'field',
  'physics-magnetic-fields-unit':'field','physics-induction-unit':'wave','capstone-crc32':'checksum','capstone-circuit':'circuit'
}
export function courseArt(unitId) {
  const name = units[unitId] ?? 'flow'
  return '<span class="course-art art-'+name+'" aria-hidden="true"><svg viewBox="0 0 144 100" focusable="false"><g>'+diagrams[name]+'</g></svg></span>'
}

