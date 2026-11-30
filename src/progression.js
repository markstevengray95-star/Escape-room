// Local, account-free solo progression. Classroom rewards remain session-only.
export const roomIds=['lab','space','bio','chem','blackout','tomb','ocean','climate'];
export const courseIds=['KS3','F','H','FT','HT','practical'];
export const medalNames={none:'In progress',bronze:'Bronze',silver:'Silver',gold:'Gold'};
const medalRank={none:0,bronze:1,silver:2,gold:3};
export const achievements={
 first:{title:'First escape',description:'Complete your first mission.'},
 scientist:{title:'Investigator',description:'Complete 24 science investigations across finished missions.'},
 detective:{title:'Evidence detective',description:'Verify a scientific incident diagnosis.'},
 engineer:{title:'Master technician',description:'Assemble both equipment kits in one mission.'},
 strategist:{title:'Strategist',description:'Verify a branching recovery strategy.'},
 explorer:{title:'Explorer',description:'Escape from three different rooms.'},
 allrooms:{title:'Science adventurer',description:'Escape from the six original rooms.'},
 expedition:{title:'Expedition master',description:'Escape from both new expedition rooms.'},
 gold:{title:'Gold standard',description:'Earn a gold mission medal.'},
 rapid:{title:'Rapid response',description:'Complete a Rapid Response challenge.'},
 full:{title:'Full protocol',description:'Complete a Full Protocol challenge.'}
};
export const challenges={
 rapid:{title:'Rapid Response',description:'Complete the full mission in 15 minutes, with equipment, mystery and branching enabled.',minutes:15,requires:1},
 full:{title:'Full Protocol',description:'Complete every scientific and recovery task in a 30-minute mission, with all systems enabled.',minutes:30,requires:3}
};
const count=(v,max=1000000)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const record=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const empty=()=>({version:1,xp:0,runs:0,wins:0,investigations:0,rooms:{},badges:[],history:[],seen:[],challengeWins:[]});
export function normalizeProgress(raw){const r=record(raw),p=empty();if(r.version!==1)return p;p.xp=count(r.xp,10000000);p.runs=count(r.runs);p.wins=Math.min(p.runs,count(r.wins));p.investigations=count(r.investigations);p.badges=Array.isArray(r.badges)?[...new Set(r.badges.filter(k=>Object.hasOwn(achievements,k)))]:[];p.challengeWins=Array.isArray(r.challengeWins)?[...new Set(r.challengeWins.filter(k=>Object.hasOwn(challenges,k)))]:[];p.seen=Array.isArray(r.seen)?[...new Set(r.seen.filter(k=>typeof k==='string'&&k.length<=100))].slice(-100):[];for(const id of roomIds){const room=record(record(r.rooms)[id]);if(!room.wins)continue;p.rooms[id]={wins:count(room.wins),medal:Object.hasOwn(medalRank,room.medal)?room.medal:'bronze',courses:Array.isArray(room.courses)?[...new Set(room.courses.filter(c=>courseIds.includes(c)))]:[]};}p.history=Array.isArray(r.history)?r.history.filter(h=>h&&roomIds.includes(h.room)&&courseIds.includes(h.course)&&Object.hasOwn(medalRank,h.medal)).slice(-20).map(h=>({room:h.room,course:h.course,medal:h.medal,xp:count(h.xp,1000),win:h.win===true,challenge:Object.hasOwn(challenges,h.challenge)?h.challenge:null})):[];return p;}
export function rankFor(xp){const level=Math.floor(count(xp,10000000)/250)+1;return {level,title:level>=12?'Science director':level>=8?'Lead researcher':level>=5?'Investigator':level>=3?'Science technician':'Research trainee',within:count(xp,10000000)%250,next:250};}
export const unlockedChallenges=p=>Object.keys(challenges).filter(k=>Object.keys(p.rooms).length>=challenges[k].requires);
export function challengeConfig(p,id){if(!unlockedChallenges(p).includes(id))return null;return {minutes:challenges[id].minutes,equipment:true,mystery:true,branching:true};}
export function missionReward(report){const completed=count(report.completed,11),total=count(report.total,11),restored=count(report.restored,4),milestones=(report.milestones||[]).filter(m=>m.done).length,win=report.win===true,full=total>0&&completed===total;const medal=win&&full&&(report.systems||[]).length===4&&restored===4&&report.mystery?.verified&&report.branch?.verified&&report.equipment?.assembled===2&&report.equipment?.collected===5?'gold':win&&full?'silver':completed>0?'bronze':'none';const xp=completed*10+Math.min(5,milestones)*3+restored*5+(report.mystery?.verified?15:0)+(report.branch?.verified?10:0)+count(report.equipment?.assembled,2)*5+count(report.bonusCount,2)*5+count(report.specialist?.completed,5)*5+(win?50:0);return {xp,medal,completed,win};}
export function recordMission(raw,report,{id,room,course,challenge=null}={}){const p=normalizeProgress(raw),reward=missionReward(report);if(typeof id!=='string'||!id||id.length>100||!roomIds.includes(room)||!courseIds.includes(course)||p.seen.includes(id)||(!reward.xp&&!reward.win))return {progress:p,reward,newBadges:[],newChallenges:[],recorded:false};const before=unlockedChallenges(p);const validChallenge=challengeConfig(p,challenge)&&course!=='practical'&&reward.medal==='gold'&&reward.win&&Number.isFinite(report.elapsed)&&report.elapsed<=challenges[challenge].minutes*60+count(report.bonusSeconds,60)?challenge:null;
p.seen=[...p.seen,id].slice(-100);p.runs++;p.xp=count(p.xp+reward.xp,10000000);p.investigations+=reward.completed;if(reward.win){p.wins++;const best=p.rooms[room]||{wins:0,medal:'none',courses:[]};p.rooms[room]={wins:best.wins+1,medal:medalRank[reward.medal]>medalRank[best.medal]?reward.medal:best.medal,courses:[...new Set([...best.courses,course])]};}if(validChallenge&&!p.challengeWins.includes(validChallenge))p.challengeWins.push(validChallenge);
p.history=[...p.history,{room,course,medal:reward.medal,xp:reward.xp,win:reward.win,challenge:validChallenge}].slice(-20);
const flags={first:p.wins>0,scientist:p.investigations>=24,detective:report.mystery?.verified,engineer:report.equipment?.assembled===2,strategist:report.branch?.verified,explorer:Object.keys(p.rooms).length>=3,allrooms:['lab','space','bio','chem','blackout','tomb'].every(id=>p.rooms[id]),expedition:!!p.rooms.ocean&&!!p.rooms.climate,gold:reward.medal==='gold',rapid:p.challengeWins.includes('rapid'),full:p.challengeWins.includes('full')};const newBadges=Object.keys(achievements).filter(k=>flags[k]&&!p.badges.includes(k));p.badges.push(...newBadges);return {progress:p,reward,newBadges,newChallenges:unlockedChallenges(p).filter(k=>!before.includes(k)),recorded:true};}
export function loadProgress(){try{return normalizeProgress(JSON.parse(localStorage.getItem('escape-progress-v1')||'null'));}catch{return empty();}}
export function saveProgress(p){try{localStorage.setItem('escape-progress-v1',JSON.stringify(normalizeProgress(p)));return true;}catch{return false;}}
