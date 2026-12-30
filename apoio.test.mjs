import test from 'node:test';
import assert from 'node:assert/strict';
import { PIX } from './apoio-pix.mjs';
import { apoioHTML } from './apoio.mjs';
function tlv(s) {
  const out = new Map();
  while (s.length) {
    assert.match(s.slice(0,4), /^\d{4}$/);
    const len = Number(s.slice(2,4)), val = s.slice(4,4+len);
    assert.equal(val.length,len); out.set(s.slice(0,2),val); s=s.slice(4+len);
  }
  return out;
}
function crc16(s) {
  let crc=65535;
  for(const b of new TextEncoder().encode(s)){
    crc ^= b<<8;
    for(let j=0;j<8;j++) crc=((crc<<1)^((crc&0x8000)?0x1021:0))&0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
test('Pix fornecido: checksum, chave, moeda, beneficiário e valor livre',()=>{
  const p=tlv(PIX.codigo);
  assert.equal(p.get('63'),crc16(PIX.codigo.slice(0,-4)));
  const merchant=tlv(p.get('26'));
  assert.equal(merchant.get('00'),'BR.GOV.BCB.PIX');
  assert.equal(merchant.get('01'),PIX.chave);
  assert.equal(p.get('59'),PIX.recebedor.toUpperCase());
  assert.equal(p.get('53'),'986');
  assert.equal(p.get('58'),'BR');
  assert.equal(p.has('54'),false);
});
test('Contribuição livre sem checkout ou bloqueio de tratamento',()=>{
  const html=apoioHTML();
  assert.match(html,/R\$ 5/);assert.match(html,/Outro valor/);assert.match(html,/Pix Copia e Cola/);assert.match(html,/não substitui tratamento/);assert.match(html,/href="#\/hoje"/);assert.doesNotMatch(html,/<form|<script|<iframe/);
});
