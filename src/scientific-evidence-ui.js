import {evidenceRecords} from './scientific-evidence.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function scientificEvidenceHTML(records){
 if(!records?.length)return '';
 return '<section class="scientific-evidence"><h2>Verified experimental records</h2><p>'+records.length+' completed practical '+(records.length===1?'investigation':'investigations')+' · simulated measurements</p>'+records.map(r=>'<details class="experiment-record"><summary>'+esc(r.title)+'</summary><table><thead><tr><th scope="col">Method</th><th scope="col">Observation</th></tr></thead><tbody>'+r.method.map(s=>'<tr><td>'+esc(s.action)+'</td><td>'+esc(s.reading)+'</td></tr>').join('')+'</tbody></table>'+(r.formula?'<p><strong>Equation:</strong> '+esc(r.formula)+'</p>':'')+'<p>'+esc(r.prompt)+'</p><p><strong>Verified conclusion:</strong> '+esc(r.conclusion)+'</p><p>'+esc(r.explanation)+'</p></details>').join('')+'</section>';
}
export function evidenceNotebookHTML(state){return scientificEvidenceHTML(evidenceRecords(state));}
