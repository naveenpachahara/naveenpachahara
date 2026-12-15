import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const cfg = JSON.parse(await fs.readFile(path.join(here, "config.json"), "utf8"));
let stats = {
  contributions: 0, repositories: 0, stars: 0, pullRequests: 0,
  issues: 0, followers: 0, weeks: [], fetchedAt: null
};
try { stats = { ...stats, ...JSON.parse(await fs.readFile(path.join(here,"data/github.json"),"utf8")) }; } catch {}

const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const isDark = process.argv.includes("--dark");
const theme = isDark ? cfg.dark : cfg.light;
const W = 1280, red = cfg.accent;
const panel = theme.panel, bg = theme.background, fg = theme.text, muted = theme.muted;
const squares = (x,y,cols,rows,size=13,gap=5,seed=0) => {
 let s="";
 for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
  const v=(r*17+c*31+seed*13)%13;
  const opacity=[.14,.2,.27,.34,.42,.52,.64,.78,.9][v%9];
  s+=`<rect x="${x+c*(size+gap)}" y="${y+r*(size+gap)}" width="${size}" height="${size}" rx="3" fill="${red}" opacity="${opacity}"/>`;
 }
 return s;
};
const rect=(x,y,w,h,rx=18)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${panel}" stroke="${red}" stroke-opacity=".3"/>`;
const txt=(x,y,t,size=20,fill=fg,weight=400)=>`<text x="${x}" y="${y}" fill="${fill}" font-family="JetBrains Mono, monospace" font-size="${size}" font-weight="${weight}">${esc(t)}</text>`;
const card=(title,x,y,w,h,body)=>`${rect(x,y,w,h)}${txt(x+24,y+39,title,23,red,700)}${body}`;
const portrait = await fs.readFile(path.join(here,"assets/naveen-red-pixel-portrait.png"));
const portraitData = `data:image/png;base64,${portrait.toString("base64")}`;

const header = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="420" viewBox="0 0 ${W} 420">
<defs><style>
@keyframes build{0%{opacity:.08}65%{opacity:1}100%{opacity:1}}
@keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}
.square{animation:build 3.5s ease-out both}
@media(prefers-reduced-motion:reduce){.square{animation:none;opacity:1}}
</style></defs><rect width="1280" height="420" rx="24" fill="${bg}"/>
${squares(18,18,28,8,11,5,1)}
<image href="${portraitData}" x="30" y="28" width="320" height="320" preserveAspectRatio="xMidYMid slice"/>
${txt(390,105,cfg.name.toUpperCase(),48,fg,800)}
${txt(392,151,`${cfg.role}  |  MERN Stack  |  AI Enthusiast`,22,red,600)}
${txt(392,213,"Building useful products, one commit at a time.",19,fg)}
${txt(392,249,"Strong CS fundamentals • 200+ DSA problems",18,muted)}
${txt(392,285,cfg.location,18,muted)}
${rect(920,45,330,245)}
${txt(950,90,"> git log --oneline",19,red,700)}
${["Build AI-powered products","Contribute to open source","Learn system design","Explore GenAI"].map((v,i)=>txt(950,137+i*36,`• ${v}`,16,fg)).join("")}
${txt(950,265,"$ keep_building()",16,red)}
</svg>`;

const about = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="230" viewBox="0 0 1280 230">
<rect width="1280" height="230" rx="20" fill="${bg}"/>${card("ABOUT ME",15,12,1250,205,
`<path d="M55 75 V185" stroke="${red}" stroke-width="3" stroke-dasharray="5 8"/>
${cfg.about.map((v,i)=>txt(82,88+i*31,`› ${v}`,17,fg)).join("")}
${txt(900,85,"DELHI, INDIA",17,red,700)}${txt(900,120,cfg.email,16,muted)}${txt(900,155,"B.Tech CSE · HMRITM · GGSIPU",15,muted)}`)}
</svg>`;

const skills = cfg.skills.slice(0,12);
const stack = `<svg xmlns="http://www.w3.org/2000/svg" width="630" height="250" viewBox="0 0 630 250">
<rect width="630" height="250" rx="20" fill="${bg}"/>${card("TECH STACK",10,10,610,230,
skills.map((s,i)=>{let x=35+(i%4)*145,y=83+Math.floor(i/4)*54;return `${rect(x,y,126,40,9)}${txt(x+12,y+26,s,14,fg,600)}`}).join(""))}
</svg>`;

const statsCard = `<svg xmlns="http://www.w3.org/2000/svg" width="630" height="250" viewBox="0 0 630 250">
<rect width="630" height="250" rx="20" fill="${bg}"/>${card("GITHUB STATS",10,10,610,230,
[
["Contributions",stats.contributions],["Repositories",stats.repositories],["Stars",stats.stars],["Pull requests",stats.pullRequests]
].map(([label,val],i)=>{let x=40+i*145;return `${txt(x,112,String(val),30,red,800)}${txt(x,143,label,13,muted)}`}).join("")+squares(42,174,38,2,7,5,2))}
</svg>`;

const weeks = stats.weeks?.length ? stats.weeks : [];
let heat="";
if(weeks.length){
 weeks.slice(-53).forEach((week,c)=>week.contributionDays.forEach((day,r)=>{
  const level=day.contributionLevel||"NONE";
  const opacity=level==="NONE"?.08:level==="FIRST_QUARTILE"?.3:level==="SECOND_QUARTILE"?.55:level==="THIRD_QUARTILE"?.78:.98;
  heat+=`<rect x="${35+c*21}" y="${76+r*19}" width="15" height="15" rx="3" fill="${red}" opacity="${opacity}"><title>${esc(day.date)}: ${day.contributionCount} contributions</title></rect>`;
 }));
}else heat=squares(35,76,53,7,15,6,3);
const contribution = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="245" viewBox="0 0 1280 245">
<rect width="1280" height="245" rx="20" fill="${bg}"/>${card("CONTRIBUTION GRAPH",10,10,1260,225,heat+txt(35,222,"GitHub contribution activity · fetched from your profile",14,muted))}
</svg>`;

const projects = cfg.projects.map((p,i)=>{
 const x=20+i*310;
 return `${rect(x,74,290,130,12)}${txt(x+16,106,p.name,16,red,700)}${txt(x+16,136,p.description.slice(0,35),12,fg)}${txt(x+16,157,p.stack.slice(0,34),11,muted)}${txt(x+16,187,"OPEN PROJECT ↗",13,red,700)}`;
}).join("");
const projectCard = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="230" viewBox="0 0 1280 230">
<rect width="1280" height="230" rx="20" fill="${bg}"/>${card("FEATURED PROJECTS",10,10,1260,210,projects)}
</svg>`;

const out = path.join(here,"cards");
await fs.mkdir(out,{recursive:true});
const cards = {header,about,stack,stats:statsCard,contributions:contribution,projects:projectCard};
for(const [name,svg] of Object.entries(cards)){
 await fs.writeFile(path.join(out,`${name}-${isDark?"dark":"light"}.svg`),svg);
}
const picture=(name,alt)=>`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">\n  <img alt="${alt}" src="profile/cards/${name}-light.svg" width="100%">\n</picture>`;
const projectLinks=cfg.projects.map(p=>`- **[${p.name}](${p.repo})** — ${p.description}  \n  ${p.stack} · [Live / details](${p.demo})`).join("\n");
const readme=`<!-- Generated by profile/render.mjs. Edit profile/config.json instead. -->\n# ${cfg.name}\n\n${picture("header",`${cfg.name} — ${cfg.role}`)}\n\n${picture("about","About me")}\n\n<div align="center">\n\n${picture("stack","Tech stack")}\n\n${picture("stats","GitHub statistics")}\n\n</div>\n\n${picture("contributions","GitHub contribution graph")}\n\n${picture("projects","Featured projects")}\n\n## Projects\n\n${projectLinks}\n\n## Connect\n\n[LinkedIn](${cfg.linkedin}) · [GitHub](${cfg.github}) · [Email](mailto:${cfg.email})\n\n---\n\n<div align="center"><code>git push origin main</code> · <strong>Everything up-to-date.</strong></div>\n`;
await fs.writeFile(path.join(root,"README.md"),readme);
console.log(`Rendered ${Object.keys(cards).length} SVG cards (${isDark?"dark":"light"}) and README.md.`);
