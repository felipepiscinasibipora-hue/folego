// Inventário de todos os contextos narrados. Mantém variantes por produto e
// identifica gravações antigas mesmo quando a frase já tem entrada no índice.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import * as K from '../condutor.mjs';
import * as T from '../conteudo.mjs';
import {ARQUIVO,ONDE,APROVADAS} from '../vozes.mjs';

export const chave = t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const frases = new Map();
function grupo(contexto, lista){
  for(const texto of lista.filter(Boolean)){
    for(const [variante,t] of [['geral',texto],['vape',T.paraVape(texto)]]){
      const k=chave(t);
      if(!frases.has(k))frases.set(k,{texto:t,contextos:[]});
      const c=contexto+(variante==='vape'&&t!==texto?' (vape)':'');
      if(!frases.get(k).contextos.includes(c))frases.get(k).contextos.push(c);
    }
  }
}
grupo('Onda — corpo e intensidade',[K.mostrar({no:'onda'},{}).fala,...K.ONDA.map(x=>x[1])]);
grupo('SOS — segurança',[K.PARE,...K.cuidado({insulina:true}),...['volante','acucar','dor','corpo','checar','mal'].flatMap(no=>[K.mostrar({no,sentiu:false},{}).fala,K.mostrar({no,sentiu:true},{}).fala])]);
grupo('SOS — início e continuidade',['entra','pergunta','gente','longe','motivo'].map(no=>K.mostrar({no},{}).fala));
grupo('Apertar e soltar',[K.mostrar({no:'segurar'},{}).fala,...Object.values(K.APERTO)]);
grupo('Água',[K.mostrar({no:'agua'},{}).fala,...K.GOLE]);
grupo('Respiração',[K.mostrar({no:'respirar'},{}).fala,'Solte devagar.']);
grupo('Galhos',[K.mostrar({no:'galhos'},{}).fala,'Ligou. Olha o muriqui passando.']);
grupo('Rajada — SOS curta',K.falas('rajada',{}).map(x=>x[1]));
grupo('Rajada — prática longa e estática',[...T.FALAS_RAJADA.map(x=>x[1]),T.RAJADA_MOUSE,T.roteiroRajada(180,true)[0][1]]);
grupo('Caminhada — orientação',[...K.falas('andar',{noite:false}),...K.falas('andar',{noite:true})].map(x=>x[1]));
grupo('Caminhada — observação',Array.from({length:24},(_,i)=>K.pedido(i)));
grupo('Emoções',T.EMOCOES.flatMap(x=>x.slice(1)));
grupo('Pensamentos',T.PENSAMENTOS.flatMap(x=>x.slice(1)));
grupo('Configuração e encerramento',['Voz ligada.','Pronto. Guarde o celular. Apertou de novo, volte.']);
const banco=readFileSync(new URL('../'+ARQUIVO,import.meta.url));
export const inventario = [...frases].map(([k,f])=>{
  const p=ONDE[k];
  const a=p&&banco.subarray(p[0],p[0]+p[1]);
  const ok=a&&a.subarray(0,4).toString('ascii')==='fLaC'&&Object.hasOwn(APROVADAS,k)&&createHash('sha256').update(a).digest('hex')===APROVADAS[k];
  return {...f,chave:k,estado:!p?'ausente':ok?'nova':'antiga'};
});
export const faltam=inventario.filter(f=>f.estado!=='nova');
if(process.argv[1]===fileURLToPath(import.meta.url)){
  console.log({ativas:inventario.length,novas:inventario.length-faltam.length,antigas:faltam.filter(x=>x.estado==='antiga').length,ausentes:faltam.filter(x=>x.estado==='ausente').length});
  if(process.argv.includes('--roteiro')){
    const linhas=['# Roteiro definitivo — gravações ainda necessárias','','Use exatamente a mesma voz, modelo e direção do Google AI Studio das 35 gravações aprovadas. Português brasileiro, natural, calmo e claro. Leia apenas o texto de cada frase, com uma pausa de aproximadamente 1,5 s entre elas. Não leia os números, títulos nem instruções. As orientações de segurança devem manter todas as palavras.','','Cada frase deve ser exportada em WAV, segmentada e conferida pelo texto exato. Não regrave as 35 já aprovadas.','','## Frases a gravar ('+faltam.length+')',''];
    let ant='';
    faltam.forEach((f,i)=>{const c=f.contextos[0];if(c!==ant){linhas.push('### '+c,'');ant=c;}linhas.push((i+1)+'. '+f.texto,'');});
    writeFileSync(new URL('../docs/NARRACAO-DEFINITIVA.md',import.meta.url),linhas.join('\n'));
  }
  if(process.argv.includes('--check')&&faltam.length)process.exitCode=1;
}
