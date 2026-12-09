// Capstone 1: error-detecting codes. CRC-32 is built from scratch in Python (Maths track, Discrete
// strand) and then in C (C track). Every expected value was computed with Python's zlib and is checked
// again against Node's zlib in tests/capstones.test.mjs, so the graders are an oracle the learner did
// not write. Plan: research/roadmap-plan/cross-course-capstones.md.
import { exercise, practice } from './studio-defs.mjs'
import { codingTask } from './math-linear.mjs'
import { cppCase as cCase } from './cpp-bank.mjs'

const bytes = text => [...text].map(char => char.charCodeAt(0))
const fox = 'The quick brown fox jumps over the lazy dog'

// ---------- Python milestones (Maths track, Discrete strand) --------------------------------------
const discrete = 'math-discrete'
const pythonTask = (id, objective, title, prompt, starter, solution, cases, hints, takeaway) =>
  ({ ...codingTask(id, discrete, objective, 'independent', title, prompt, starter, solution, cases, hints, takeaway), optional: true })

const sumSource = 'def sum8(data):\n    return sum(data) % 256'
const adlerSource = `def adler32(data):
    a, b = 1, 0
    for x in data:
        a = (a + x) % 65521
        b = (b + a) % 65521
    return b * 65536 + a`
const crcSource = `def crc32(data):
    crc = 0xFFFFFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            if crc & 1:
                crc = (crc >> 1) ^ 0xEDB88320
            else:
                crc >>= 1
    return crc ^ 0xFFFFFFFF`
const tableSource = `def crc_table():
    table = []
    for n in range(256):
        c = n
        for _ in range(8):
            if c & 1:
                c = (c >> 1) ^ 0xEDB88320
            else:
                c >>= 1
        table.append(c)
    return table

def crc32_fast(data):
    table = crc_table()
    crc = 0xFFFFFFFF
    for byte in data:
        crc = (crc >> 8) ^ table[(crc ^ byte) & 0xFF]
    return crc ^ 0xFFFFFFFF`

const adler = pythonTask('math-crc-adler32', 'math-modular', 'Capstone 1 · Two running sums: Adler-32',
  'A plain checksum, sum8(data) = sum(data) % 256, cannot tell "ab" from "ba": both give 195, because addition ignores order. Adler-32, the check inside every zlib stream, keeps two running sums modulo the prime 65521. Start with a = 1 and b = 0. For each byte x in order, set a = (a + x) mod 65521, then b = (b + a) mod 65521. The result is b × 65536 + a. Implement adler32(data), where data is a list of byte values from 0 to 255. b adds up every intermediate a, so a byte counts once for each position after it, and order now matters.',
  'def adler32(data):\n    pass',
  adlerSource,
  [
    ['adler32', [bytes('Wikipedia')], 300286872, 'The standard example', '"Wikipedia" gives a = 920 and b = 4582, so the result is 0x11E60398. Trace a and b for the first two letters by hand.'],
    ['adler32', [[]], 1, 'No bytes', 'a starts at 1 and b at 0, so an empty message gives 1, not 0.'],
    ['adler32', [bytes('ab')], 19267780, 'ab', 'a ends at 196 in both orders. b is 98 + 196 = 294 for "ab".'],
    ['adler32', [bytes('ba')], 19333316, 'ba: the swap that sum8 misses', 'b is 99 + 196 = 295 for "ba", so the swap changes the check, while sum8 gives 195 for both.'],
    ['adler32', [Array(300).fill(255)], 3104778980, 'Sums that pass the prime', 'a reaches 76501 and wraps to 10980. Reduce after every byte so a and b stay below 65521.'],
    ['adler32', [[0, 0, 0, 0, 0]], 327681, 'Zero bytes still count', 'Each 0 leaves a at 1 but adds 1 to b, so five zeros give b = 5. A message of zeros is not invisible to Adler-32.']
  ],
  ['Keep two names, a = 1 and b = 0. Update a first, then add the new a into b.', 'Reduce both sums modulo 65521 inside the loop. The result packs b into the upper 16 bits: b * 65536 + a.'],
  'Adler-32 weights each byte by its distance from the end, so swapping two different bytes changes b even though a stays the same.')

const divide = pythonTask('math-crc-divide', 'math-bitwise', 'Capstone 2 · Long division with XOR',
  'A CRC is the remainder of a division in which subtraction is replaced by XOR, so no column ever borrows. Implement crc_remainder(message, generator). Both are strings of "0" and "1", and the generator starts with "1". Let w = len(generator) − 1. Append w zeros to the message. Then walk the first len(message) positions from the left: wherever the current bit is "1", XOR the generator into the bits starting there. Return the last w bits as a string. Sending message + remainder gives a bit string that leaves remainder 0, which is what a receiver checks.',
  'def crc_remainder(message, generator):\n    pass',
  `def crc_remainder(message, generator):
    width = len(generator) - 1
    bits = list(message + "0" * width)
    for i in range(len(message)):
        if bits[i] == "1":
            for k in range(len(generator)):
                bits[i + k] = "0" if bits[i + k] == generator[k] else "1"
    return "".join(bits[-width:])`,
  [
    ['crc_remainder', ['11010011101100', '1011'], '100', 'A 14-bit message', 'Line the generator up under each leading 1 and XOR. Fourteen steps later the last three bits are 100.'],
    ['crc_remainder', ['11010011101100100', '1011'], '000', 'Message plus its remainder', 'Appending the remainder 100 makes the whole string divisible by 1011. Use the same function to check a received message.'],
    ['crc_remainder', ['1101', '11'], '1', 'Generator 11 is a parity bit', 'Dividing by 11 leaves 1 exactly when the message has an odd number of 1s. Parity is the smallest CRC.'],
    ['crc_remainder', ['1001', '11'], '0', 'Even parity', 'Two 1s give remainder 0.'],
    ['crc_remainder', ['0000', '1011'], '000', 'All zeros', 'No position starts with 1, so nothing is ever XORed.'],
    ['crc_remainder', ['1', '1011'], '011', 'A message shorter than the generator', 'Append three zeros first, 1000, then XOR once with 1011 to leave 011.']
  ],
  ['Work on a list of characters so you can change one bit at a time. Pad with len(generator) − 1 zeros before you start.', 'XOR of two bit characters is "0" when they match and "1" when they differ. Only start an XOR at positions that hold "1".'],
  'CRC division is ordinary long division with XOR in place of subtraction. The remainder is as wide as the generator minus one bit.')

const crc32 = pythonTask('math-crc32', 'math-bitwise', 'Capstone 3 · CRC-32 one bit at a time',
  'CRC-32 is the 32-bit CRC used by ZIP, PNG, gzip and Ethernet. Implement crc32(data) for a list of byte values. It is the division from the last milestone with three conventions. (1) Start the 32-bit register at 0xFFFFFFFF, so leading zero bytes still change the result. (2) Bits enter lowest first, so the register shifts right and the generator appears bit-reversed as 0xEDB88320. (3) XOR the final register with 0xFFFFFFFF. For each byte: XOR it into the register, then 8 times: if the lowest bit is 1, shift right by 1 and XOR with 0xEDB88320, otherwise just shift right by 1. Python integers never overflow, so check that every value stays below 2³².',
  'def crc32(data):\n    pass',
  crcSource,
  [
    ['crc32', [bytes('123456789')], 3421780262, 'The standard check value', 'Every CRC-32 implementation must give 0xCBF43926 for the ASCII digits 1 to 9.'],
    ['crc32', [[]], 0, 'No bytes', '0xFFFFFFFF XOR 0xFFFFFFFF is 0.'],
    ['crc32', [[0]], 3523407757, 'One zero byte', 'Starting at 0xFFFFFFFF makes a zero byte visible: 0xD202EF8D.'],
    ['crc32', [[0, 0, 0, 0]], 558161692, 'Four zero bytes', 'A CRC that started at 0 would give 0 for any run of zeros. The starting value prevents that: 0x2144DF1C.'],
    ['crc32', [bytes('a')], 3904355907, 'One letter', '0xE8B7BE43.'],
    ['crc32', [bytes(fox)], 1095738169, 'A whole sentence', '0x414FA339, the same value that zlib.crc32 gives.'],
    ['crc32', [[255, 255, 255, 255]], 4294967295, 'Four 0xFF bytes', 'The first four XORs cancel the starting value, and the result is 0xFFFFFFFF.']
  ],
  ['XOR each whole byte into the low 8 bits of the register before its 8 shifts.', 'Test crc & 1 before shifting, because the shift loses that bit. Finish with crc ^ 0xFFFFFFFF.'],
  'Shifting right and XORing with 0xEDB88320 is the same XOR division as before, run on bits that arrive lowest first.')

const table = pythonTask('math-crc-table', 'math-bitwise', 'Capstone 4 · A table that does eight steps at once',
  'The 8 inner steps of crc32 depend only on the low 8 bits of the register after the byte is XORed in. So precompute them. crc_table() returns a list of 256 numbers: entry n is the value of n after running the 8 shift-and-XOR steps from the last milestone. crc32_fast(data) then handles each byte in one step: crc = (crc >> 8) ^ table[(crc ^ byte) & 0xFF], with the same starting value and final XOR as crc32. Implement both. The bit loop does 8 steps for each byte and the table does 1 lookup, at the cost of 256 stored numbers.',
  'def crc_table():\n    pass\n\ndef crc32_fast(data):\n    pass',
  tableSource,
  [
    ['crc_table', [], null, 'The whole table', 'Entry 0 is 0, entry 1 is 0x77073096 and entry 128 is the generator itself, 0xEDB88320.'],
    ['crc32_fast', [bytes('123456789')], 3421780262, 'Same check value as the bit loop', 'The table changes how fast the answer comes, not the answer.'],
    ['crc32_fast', [[]], 0, 'No bytes', 'With no lookups, the two XORs with 0xFFFFFFFF cancel.'],
    ['crc32_fast', [bytes(fox)], 1095738169, 'A whole sentence', 'Matches crc32 and zlib: 0x414FA339.'],
    ['crc32_fast', [[0, 0, 0, 0]], 558161692, 'Zeros', 'Matches the bit loop on the case a CRC starting at 0 would miss.']
  ],
  ['Reuse the 8-step loop from crc32 on the number n alone, starting from c = n with no initial XOR.', 'In crc32_fast, the byte selects the entry: index = (crc ^ byte) & 0xFF. The rest of the register moves down 8 bits.'],
  'A lookup table trades 256 stored values for 8 times fewer steps per byte. Both versions must agree on every input.')

const detectSolution = `def sum8(data):
    return sum(data) % 256

${adlerSource}

${crcSource}

def missed(data):
    bits = 8 * len(data)
    checks = [sum8, adler32, crc32]
    before = [check(data) for check in checks]
    counts = [0, 0, 0, 0]
    for i in range(bits):
        for j in range(i + 1, bits):
            changed = list(data)
            changed[i // 8] ^= 1 << (i % 8)
            changed[j // 8] ^= 1 << (j % 8)
            counts[0] += 1
            for k in range(3):
                if checks[k](changed) == before[k]:
                    counts[k + 1] += 1
    return counts`
const detect = pythonTask('math-crc-detect', 'math-combinations', 'Capstone 5 · Count the errors each check misses',
  'Measure what each check is worth. Implement missed(data): consider every way to flip exactly two different bits of the message (bit i of the whole message is bit i % 8 of byte i // 8). For each, compare sum8, adler32 and crc32 of the damaged copy with their values on the original. Return [pairs, sum8 misses, adler32 misses, crc32 misses], where pairs is the number of two-bit errors tried and a miss is an error that leaves the check unchanged. Paste your adler32 and crc32 from the earlier milestones and add sum8. Predict pairs with a counting formula before you run anything.',
  `def sum8(data):
    return sum(data) % 256

# Paste adler32 and crc32 from the earlier milestones here.

def missed(data):
    pass`,
  detectSolution,
  [
    ['missed', [bytes('ab')], [120, 3, 0, 0], 'Two letters', '16 bits give C(16, 2) = 120 pairs. sum8 misses a pair when one flip subtracts exactly what the other adds: the same bit going 1 → 0 in one byte and 0 → 1 in the other. Flipping bit 7 in both bytes also cancels, because 128 + 128 = 256.'],

    ['missed', [[0, 0]], [120, 1, 0, 0], 'Two zero bytes', 'Every flip of a zero bit adds to the sum, so only bit 7 in both bytes cancels: 128 + 128 is 0 modulo 256.'],
    ['missed', [bytes('Desk')], [496, 26, 0, 0], 'A four-letter word', 'C(32, 2) = 496. sum8 misses 26 of them. Neither Adler-32 nor CRC-32 misses any two-bit error here.'],
    ['missed', [[1, 2, 3, 4]], [496, 17, 0, 0], 'The bytes 1 to 4', 'The number of sum8 misses depends on which bits are set, because a flip from 1 to 0 subtracts and a flip from 0 to 1 adds.'],
    ['missed', [[]], [0, 0, 0, 0], 'An empty message', 'There are no bits, so no pairs.'],
    ['missed', [[7]], [28, 0, 0, 0], 'One byte', 'Two flips inside one byte change it, so no check misses them, sum8 included.']
  ],
  ['Loop over i and then j from i + 1, so each pair is tried once. Copy the list before flipping, so the original stays unchanged.', 'Flip bit i with changed[i // 8] ^= 1 << (i % 8). Compute each check on the original once, before the loops.'],
  'Counting every error of one kind turns "CRC is stronger" into numbers: on these messages a plain sum misses dozens of two-bit errors and CRC-32 misses none.')

// The whole table is long, so the test stores it computed rather than written out.
table.tests[0].want = (() => {
  const rows = []
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1
    rows.push(c >>> 0)
  }
  return rows
})()

export const crcMathBank = [adler, divide, crc32, table, detect]

// ---------- C milestones (C track) -----------------------------------------------------------------
export const crcCSkill = { id: 'c-capstone-crc', title: 'Capstone · CRC-32 in C', optional: true,
  summary: 'Port the Python CRC-32 to C with exact-width unsigned types, and check framed records with it.', requires: [] }
const indent = text => text.split('\n').map(line => line ? '    ' + line : line).join('\n')
const source = (headers, signature, body) =>
  ['stdio.h', 'stdint.h', ...headers].map(header => '#include <' + header + '>').join('\n') + '\n\n' + signature + ' {\n' + indent(body) + '\n}'
const drive = body => '#include <string.h>\n\nint main(void) {\n' + indent(body) + '\n    return 0;\n}\n'
const readLine = 'char line[128] = "";\nif (fgets(line, sizeof line, stdin) != NULL) line[strcspn(line, "\\n")] = \'\\0\';\n'
const cTask = (kind, title, hints, id, objective, prompt, headers, signature, body, starter, cases, explanation, driver) =>
  practice(id, crcCSkill.id, kind, title, {
    ...exercise(id, objective, prompt, source(headers, signature, starter), source(headers, signature, body),
      cases.map(row => cCase(...row)), explanation, { input: cases[0][0], driver }), kind, hints })

const shiftExample = practice('c-crc-shift-example', crcCSkill.id, 'worked', 'Capstone 6 · Shift a signed and an unsigned register', {
  objective: 'c-sizes', difficulty: 'intro',
  prompt: 'The same 32 bits sit in an int and in a uint32_t. Predict each printed value before revealing the reasoning.',
  example: {
    code: `#include <stdio.h>
#include <stdint.h>

int main(void) {
    int s = (int)0x80000001u;
    uint32_t u = 0x80000001u;
    printf("%d %u\\n", s >> 1, u >> 1);
    printf("%08x %08x\\n", (uint32_t)(s >> 1), u >> 1);
    uint8_t byte = 0x61;
    uint32_t reg = 0xFFFFFFFFu ^ byte;
    printf("%08x %u\\n", reg, reg & 1u);
    return 0;
}`,
    why: 'Why must a CRC register be uint32_t rather than int, when both are 32 bits wide here?',
    reasoning: 'The program prints "-1073741824 1073741824", then "c0000000 40000000", then "ffffff9e 0". Shifting the negative int right copies its top bit back in, so 1 bits flood in from the left (0xC0000000). Shifting the uint32_t brings in a 0 (0x40000000). The C standard leaves the signed result to the implementation, and a CRC needs the zero every time. The last line shows the first step of CRC-32 on "a": XORing 0x61 into 0xFFFFFFFF gives 0xFFFFFF9E, whose low bit is 0, so the first of its 8 steps is a plain shift.'
  }
})

const crcBody = `uint32_t crc = 0xFFFFFFFFu;
for (size_t i = 0; i < n; i++) {
    crc ^= data[i];
    for (int k = 0; k < 8; k++) {
        if (crc & 1u) crc = (crc >> 1) ^ 0xEDB88320u;
        else crc >>= 1;
    }
}
return crc ^ 0xFFFFFFFFu;`
const lineCases = [
  ['123456789', 'cbf43926', 'The standard check value'],
  ['', '00000000', 'An empty line'],
  ['a', 'e8b7be43', 'One letter'],
  [fox, '414fa339', 'A whole sentence'],
  ['Python Desk', null, 'Matches your Python crc32']
]
const bitwise = cTask('guided', 'Capstone 7 · Port CRC-32 to C one bit at a time',
  ['Declare the register as uint32_t and write the constants with a u suffix, 0xFFFFFFFFu and 0xEDB88320u.', 'The bytes arrive as unsigned char, so XORing one in never drags sign bits along. Test crc & 1u before each shift.'],
  'c-crc32-bitwise', 'c-pointer-arithmetic',
  'Complete crc32(data, n) for the n bytes starting at data, using the same steps as your Python crc32. The runner reads one line, removes its new line, passes its chars as bytes and prints the result as 8 hex digits. Check your answer for one line against Python: crc32 of the same text must match.',
  [], 'uint32_t crc32(const unsigned char *data, size_t n)', crcBody,
  'uint32_t crc = 0;\n// XOR each byte in, then do 8 shift steps.\nreturn crc;',
  lineCases,
  'A uint32_t register shifts in zeros and wraps at 2³², which is exactly the arithmetic the Python version gets by staying below 2³². The output must match Python on every line.',
  drive(readLine + 'printf("%08x\\n", crc32((const unsigned char *)line, strlen(line)));'))

const tableBody = `for (uint32_t n = 0; n < 256; n++) {
    uint32_t c = n;
    for (int k = 0; k < 8; k++) c = (c & 1u) ? (c >> 1) ^ 0xEDB88320u : c >> 1;
    table[n] = c;
}`
const fastBody = `uint32_t crc = 0xFFFFFFFFu;
for (size_t i = 0; i < n; i++) crc = (crc >> 8) ^ table[(crc ^ data[i]) & 0xFFu];
return crc ^ 0xFFFFFFFFu;`
const tableTask = cTask('independent', 'Capstone 8 · Build the lookup table in C',
  ['crc_table fills an array the caller owns. The parameter uint32_t table[256] is really a pointer to its first element.', 'In crc32_fast the index (crc ^ data[i]) & 0xFFu is always 0 to 255, so it stays inside the table.'],
  'c-crc32-table', 'c-pointer-params',
  'Complete crc_table(table), which fills the caller’s 256-entry array, and crc32_fast(table, data, n), which processes one byte per step as your Python crc32_fast does. The runner fills a table, prints entries 1, 128 and 255 as hex, then prints crc32_fast of one input line.',
  [], 'void crc_table(uint32_t table[256])', tableBody, '// Fill all 256 entries.',
  [
    ['123456789', '77073096 edb88320 2d02ef8d cbf43926', 'Table entries and the check value'],
    ['', '77073096 edb88320 2d02ef8d 00000000', 'An empty line'],
    [fox, '77073096 edb88320 2d02ef8d 414fa339', 'A whole sentence']
  ],
  'The table is filled once through a pointer to the caller’s array. After that, each byte costs one lookup, one shift and one XOR.',
  'uint32_t crc32_fast(const uint32_t table[256], const unsigned char *data, size_t n) {\n' + indent(fastBody) + '\n}\n\n' +
    drive(readLine + 'uint32_t table[256];\ncrc_table(table);\nprintf("%08x %08x %08x ", table[1], table[128], table[255]);\nprintf("%08x\\n", crc32_fast(table, (const unsigned char *)line, strlen(line)));'))
// The learner writes both functions, so the second one belongs in the editor, not the driver.
tableTask.starter = tableTask.starter + '\n\nuint32_t crc32_fast(const uint32_t table[256], const unsigned char *data, size_t n) {\n    uint32_t crc = 0;\n    return crc;\n}'
tableTask.solution = tableTask.solution + '\n\nuint32_t crc32_fast(const uint32_t table[256], const unsigned char *data, size_t n) {\n' + indent(fastBody) + '\n}'
tableTask.execution = { ...tableTask.execution, driver: drive(readLine + 'uint32_t table[256];\ncrc_table(table);\nprintf("%08x %08x %08x ", table[1], table[128], table[255]);\nprintf("%08x\\n", crc32_fast(table, (const unsigned char *)line, strlen(line)));') }

const framesBody = `char line[160];
int ok = 0;
int bad[64];
size_t bad_count = 0;
int number = 0;
while (fgets(line, sizeof line, in) != NULL) {
    number++;
    line[strcspn(line, "\\n")] = '\\0';
    if (line[0] == '\\0') continue;
    unsigned int stored = 0;
    int used = 0;
    size_t length = strlen(line);
    int framed = length >= 9 && line[8] == ' ' && strspn(line, "0123456789abcdef") == 8 &&
        sscanf(line, "%8x%n", &stored, &used) == 1 && used == 8;
    const unsigned char *payload = (const unsigned char *)line + 9;
    if (framed && crc32(payload, length - 9) == stored) ok++;
    else if (bad_count < 64) bad[bad_count++] = number;
}
printf("ok %d\\n", ok);
printf("bad:");
if (bad_count == 0) printf(" none");
for (size_t k = 0; k < bad_count; k++) printf(" %d", bad[k]);
printf("\\n");`
const frame = text => crcHex(text) + ' ' + text
function crcHex(text) {
  let crc = 0xFFFFFFFF
  for (const byte of bytes(text)) {
    crc ^= byte
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xEDB88320 : crc >>> 1
  }
  return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0')
}
const frames = cTask('transfer', 'Capstone 9 · Check a file of framed records',
  ['Read with fgets, number every line from 1, strip the new line, and skip a line that is then empty.', 'A frame is exactly 8 lowercase hex digits, one space, then the payload. Check the shape first; only then compare crc32 of the payload with the stored value.'],
  'c-crc-frames', 'c-stream-report',
  'Each line of a log is a frame: 8 lowercase hex digits holding the CRC-32 of the payload, one space, then the payload to the end of the line. Complete report(in), below your crc32: count the frames whose payload matches its stored CRC, and record the line number of every other non-blank line, whether its payload was damaged or the line is not a frame at all. Print "ok " and the count, then "bad:" followed by each line number, or " none". Lines are numbered from 1, blank lines included. The log holds at most 64 lines of at most 150 chars each, so fixed-size arrays are enough.',
  ['string.h'], 'uint32_t crc32(const unsigned char *data, size_t n)', crcBody,
  'uint32_t crc = 0;\nreturn crc;',
  [
    [[frame('oak 3'), frame('bay 0')].join('\n'), 'ok 2 bad: none', 'Two good frames'],
    [[frame('oak 3'), frame('oak 3').replace('oak 3', 'oak 8'), '', frame('pine -1')].join('\n'), 'ok 2 bad: 2', 'A changed payload'],
    [[frame('Mesa'), frame('Mesa').replace(/^./, c => c === '0' ? '1' : '0'), 'not a frame', frame('')].join('\n'), 'ok 2 bad: 2 3', 'A changed checksum and a line that is not a frame'],
    ['', 'ok 0 bad: none', 'No input'],
    [[frame('ab').toUpperCase().slice(0, 8) + ' ab', frame('ab').slice(0, 8) + 'ab', frame('ba')].join('\n'), 'ok 1 bad: 1 2', 'Capital hex digits and a missing space'],
    [Array(64).fill('x').join('\n'), 'ok 0 bad: ' + Array.from({ length: 64 }, (_, i) => i + 1).join(' '), 'The longest log: 64 bad lines']
  ],
  'Shape first, then checksum: a line that is not a frame is reported without ever computing a CRC, and a frame whose CRC disagrees is reported by line number. One pass, as in the C stream report.',
  drive('report(stdin);'))
// report is part of the learner's work too: keep crc32 and report together in the editor.
frames.starter = frames.starter + '\n\nvoid report(FILE *in) {\n    printf("ok 0\\nbad: none\\n");\n}'
frames.solution = frames.solution + '\n\nvoid report(FILE *in) {\n' + indent(framesBody) + '\n}'

export const crcCBank = [shiftExample, bitwise, tableTask, frames]

// Fill the "matches your Python" case from the same reference the test checks against zlib.
bitwise.tests[4].want = crcHex('Python Desk')
for (const task of [bitwise]) task.tests.forEach(row => { row.want = String(row.want) })
export { crcHex }

// ---------- The capstone --------------------------------------------------------------------------
export const crcCapstone = {
  id: 'crc32', title: 'Error-detecting codes: CRC-32 from scratch', short: 'CRC-32 from scratch',
  subjects: 'Discrete Maths · Number Theory · Python · C', courses: ['math', 'c'],
  question: 'How does a ZIP file know that one bit of it changed?',
  why: [
    'Every ZIP and PNG file, every gzip stream and every Ethernet frame carries a CRC-32. A receiver recomputes it and compares. Here you build that check yourself, in Python first and then in C, and measure how much better it is than adding up the bytes.',
    'Your code is graded against values from zlib, the library that real ZIP and PNG tools use. You did not write that oracle, so agreeing with it means your CRC is the real one.'
  ],
  idea: {
    title: 'The one new idea: long division with XOR',
    prose: [
      'Treat a message as a row of bits and divide it by a fixed bit pattern called the generator. Long division usually subtracts. Here subtraction is replaced by XOR, which never borrows from the next column. The remainder is the check.',
      'Example with generator 1011 and message 1101. Append three zeros, giving 1101000. Under the first 1, XOR 1011: 1101 becomes 0110, so the row is 0110000. The next 1 is one place along: 1100 XOR 1011 is 0111, giving 0011100. Again: 1110 XOR 1011 is 0101, giving 0001010. The last 1 that starts inside the message is at position 3: 1010 XOR 1011 is 0001, giving 0000001. The remainder is the last three bits, 001.',
      'Send 1101 followed by 001. The receiver divides 1101001 by 1011 and gets remainder 000. If any single bit changed on the way, the remainder is not 000. A generator of 11 gives a one-bit remainder that is just the parity of the message.'
    ],
    check: 'Milestone 2 asks for exactly this division. Its first test is a longer message; work it by hand before coding.'
  },
  breaks: [
    'Milestone 1: a plain sum cannot see a swap. sum8 gives 195 for both "ab" and "ba".',
    'Milestone 3: a CRC that started at 0 could not see zero bytes. Starting at 0xFFFFFFFF is why one zero byte gives 0xD202EF8D.',
    'C, worked example: an int register shifts sign bits in from the left. The CRC goes wrong unless the register is uint32_t.',
    'Milestone 5: a plain sum misses dozens of two-bit errors in a four-byte message. CRC-32 misses none.'
  ],
  milestones: [
    { track: 'math', task: adler, step: 'Python', oracle: 'zlib.adler32 values, such as 0x11E60398 for "Wikipedia"' },
    { track: 'math', task: divide, step: 'Python', oracle: 'Hand-worked division; message + remainder leaves 000' },
    { track: 'math', task: crc32, step: 'Python', oracle: 'zlib.crc32, including the check value 0xCBF43926' },
    { track: 'math', task: table, step: 'Python', oracle: 'The bit-at-a-time crc32 on the same inputs' },
    { track: 'math', task: detect, step: 'Python', oracle: 'Exhaustive counts over every two-bit error' },
    { track: 'c', task: shiftExample, step: 'C', oracle: 'The compiler, run in the browser' },
    { track: 'c', task: bitwise, step: 'C', oracle: 'Your Python crc32 and zlib, digit for digit' },
    { track: 'c', task: tableTask, step: 'C', oracle: 'The table entries 0x77073096 and 0xEDB88320' },
    { track: 'c', task: frames, step: 'C', oracle: 'Frames whose stored CRC came from zlib' }
  ],
  needs: [
    { need: 'Write an integer in binary and predict where a fixed-width integer wraps', lessons: ['math-binary-representation'] },
    { need: 'Test and set bits with masks, shifts and XOR', lessons: ['math-bitwise'] },
    { need: 'Do arithmetic modulo m', lessons: ['math-modular', 'nt-residues'] },
    { need: 'Count the pairs in a set of n things', lessons: ['math-combinations'] },
    { need: 'Choose exact-width unsigned types in C', lessons: ['c-sizes'] },
    { need: 'Walk a byte array through a pointer and fill a caller’s array', lessons: ['c-pointer-arithmetic', 'c-pointer-params'] },
    { need: 'Read lines with fgets and report malformed ones in one pass', lessons: ['c-strings', 'c-parse-record', 'c-stream-report'] }
  ],
  reflection: {
    prompt: 'CRC-32 is linear: for two messages of equal length, crc32(a XOR b) equals crc32(a) XOR crc32(b) XOR crc32(zeros). Explain why that makes CRC-32 a good check against accidents and a bad defence against someone who changes a file on purpose.',
    rubric: [
      'I explain that an accidental error pattern is unlikely to be a multiple of the generator, so the remainder changes.',
      'I explain that linearity lets an attacker predict how any change moves the CRC, and so fix it up to match.',
      'I name what to use against deliberate changes instead: a cryptographic hash or a message authentication code.'
    ]
  },
  sources: [
    ['Peterson and Davie, Computer Networks: A Systems Approach · 2.4 Error Detection', 'https://book.systemsapproach.org/direct/error.html'],
    ['RFC 1950, ZLIB Compressed Data Format · Adler-32', 'https://www.rfc-editor.org/rfc/rfc1950'],
    ['RFC 1952, GZIP File Format · CRC-32 sample code', 'https://www.rfc-editor.org/rfc/rfc1952']
  ]
}
