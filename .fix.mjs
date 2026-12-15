import fs from 'node:fs';
const f='src/components/Hero.tsx'; let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error(a);s=s.replace(a,()=>b)};
// Conteneur : glissement seul. Une opacité 0 ici masquerait le titre (élément LCP de l'accueil).
rep(`          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto"`,`          // Le titre est l'élément LCP de l'accueil : il commence à apparaître dès le premier rendu,
          // sans délai ni opacité 0 sur ce conteneur (sinon le LCP attend la fin du délai).
          initial={{ y: 40 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"`);
rep(`            transition={{ delay: 0.4 }}`,`            transition={{ duration: 0.8 }}`);
rep(`            transition={{ duration: 0.8, delay: 0.5 }}
            className="font-serif`,`            transition={{ duration: 0.8 }}
            className="font-serif`);
fs.writeFileSync(f,s);
