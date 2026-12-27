import { decodeTicketFromBytes, encodeTicketToBytes } from '../src';
import type { DataSequenceEntry, UicBarcodeTicket } from '../src';

function ticketWith(entry: DataSequenceEntry): UicBarcodeTicket {
  return {
    format: 'U2',
    level2SignedData: {
      level1Data: { securityProviderNum: 1187, keyId: 1, dataSequence: [entry] },
    },
  };
}

function issuedBy(issuerName: string): UicBarcodeTicket {
  return ticketWith({
    dataFormat: 'FCB3',
    decoded: {
      issuingDetail: {
        issuingYear: 2026,
        issuingDay: 10,
        issuingTime: 5,
        issuerName,
        specimen: false,
        securePaperTicket: false,
        activated: true,
      },
    },
  });
}

function roundTrip(ticket: UicBarcodeTicket): DataSequenceEntry {
  return decodeTicketFromBytes(encodeTicketToBytes(ticket)).level2SignedData.level1Data.dataSequence[0];
}

const toBits = (bytes: Iterable<number>) =>
  Array.from(bytes, b => b.toString(2).padStart(8, '0')).join('');

/** Replace octets that may not be aligned on a byte boundary. */
function replaceOctets(data: Uint8Array, from: number[], to: number[]): Uint8Array {
  const bits = toBits(data);
  expect(bits).toContain(toBits(from));
  const replaced = bits.replace(toBits(from), toBits(to));
  return Uint8Array.from(replaced.match(/.{8}/g)!, b => parseInt(b, 2));
}

describe('UTF8String fields', () => {
  it.each(['Société été', '\uFEFFSNCF', '🚆'])('round-trips %j', name => {
    expect(roundTrip(issuedBy(name)).decoded?.issuingDetail?.issuerName).toBe(name);
  });

  it('leaves a rail ticket with invalid UTF-8 undecoded and keeps its bytes', () => {
    const valid = roundTrip(issuedBy('Zorro')).data!;
    const latin1 = replaceOctets(valid, [0x5a, 0x6f, 0x72, 0x72, 0x6f], [0x5a, 0xe9, 0x72, 0x72, 0x6f]);

    const entry = roundTrip(ticketWith({ dataFormat: 'FCB3', data: latin1 }));

    expect(entry.decoded).toBeUndefined();
    expect(entry.data).toEqual(latin1);
  });

  it('refuses to encode an unpaired surrogate', () => {
    expect(() => encodeTicketToBytes(issuedBy('a\ud83d'))).toThrow(/surrogate/);
  });
});
