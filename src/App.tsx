import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { supabase } from './supabase';
import { NEXORA_HOME_IMAGE } from './nexora-home-image';
import CommunityPage from './CommunityPage';
import GlobalChat from './GlobalChat';
import ProfessionalHub from './ProfessionalHub';
import {
  Activity, Code2, KeyRound, Binary, Fingerprint, Globe, Terminal, Braces, Database, ArrowDownRight, ArrowUpRight, Bell, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3,
  Command, FileText, Filter, FolderGit2, FolderKanban, Github, LayoutDashboard,
  ListTodo, LogOut, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck,
  Sparkles, Tag, Users, MessageCircle, X, Zap, Copy, Trash2, Crown, UserPlus
} from 'lucide-react';

type Project = {
  id: string; owner_id: string; name: string; description: string; status: string;
  color: string; github_repo_full_name: string | null; github_repo_url: string | null;
  github_default_branch: string | null; created_at: string;
};
type Task = {
  id: string; project_id: string; title: string; description: string; status: 'todo'|'in_progress'|'done';
  priority: 'low'|'medium'|'high'; due_date: string | null; created_at: string;
};
type Note = { id: string; project_id: string | null; owner_id: string; title: string; body: string; created_at: string };
type Repo = { id: number; name: string; full_name: string; html_url: string; description: string | null; private: boolean; language: string | null; default_branch: string; updated_at: string };
type Page = 'overview'|'projects'|'tasks'|'calendar'|'notes'|'github'|'devtools'|'team'|'support'|'notifications'|'settings'|'admin'|'professional';

const pageTitles: Record<Page,string> = {
  overview:'Vue d’ensemble', projects:'Projets', tasks:'Tâches', calendar:'Calendrier',
  notes:'Notes & documents', github:'Dépôts GitHub', devtools:'DevTools', team:'Équipe', support:'Support', notifications:'Notifications', settings:'Paramètres', admin:'Administration', professional:'Centre professionnel'
};
const projectColors = ['violet','blue','pink','cyan','amber'];
const formatDate = (value: string | null) => value ? new Date(value + (value.length===10?'T12:00:00':'' )).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) : 'Sans échéance';
const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
};

function PublicHome({onLogin}:{onLogin:()=>void}) {
 const channel='https://whatsapp.com/channel/0029Vb7gexsFSAt5NNVokK12';
 return <div className="public-home nexora-launch"><div className="launch-glow launch-glow-one"/><div className="launch-glow launch-glow-two"/>
 <header className="public-nav launch-nav"><a className="brand" href="#top"><span className="brand-symbol">n</span>Nexora</a><nav><a href="#features">Fonctionnalités</a><a href="#workflow">Comment ça marche</a><a href="#plans">Offres</a><a href="#faq">FAQ</a><button className="nav-signin" onClick={onLogin}>Connexion</button><button className="button-primary" onClick={onLogin}>Commencer gratuitement <ArrowUpRight size={14}/></button></nav></header>
 <main id="top"><section className="launch-hero"><div className="launch-light-ribbon"/>
 <div className="launch-hero-copy"><div className="launch-pill"><span/> PLATEFORME DE PRODUCTIVITÉ & COLLABORATION</div><h1>Automatisez votre organisation.<br/><span>Faites grandir vos projets.</span></h1><p className="launch-lead">Nexora réunit vos projets, tâches, notes, équipes, messages et dépôts GitHub dans un espace de travail unique. Passez d’une idée à un plan clair, puis d’un plan à des résultats concrets.</p><div className="public-actions launch-actions"><button className="button-primary" onClick={onLogin}>Commencer gratuitement <ArrowUpRight size={16}/></button><a href="#product-preview">Découvrir la plateforme <ChevronRight size={15}/></a></div><div className="launch-proof"><span><ShieldCheck size={15}/> Espace personnel protégé</span><span><Users size={15}/> Collaboration intégrée</span><span><Github size={15}/> Connexion GitHub</span></div></div>
 <div className="launch-visual" id="product-preview"><div className="launch-visual-orbit orbit-a"/><div className="launch-visual-orbit orbit-b"/><div className="launch-dashboard"><div className="launch-dash-top"><div className="launch-dash-brand"><span className="brand-symbol">n</span><b>Nexora Core</b><small>WORKSPACE OVERVIEW</small></div><span className="launch-status"><i/> ESPACE ACTIF</span></div><div className="launch-dash-body"><aside className="launch-dash-sidebar"><b>ESPACE</b><span className="active"><LayoutDashboard size={13}/> Vue générale</span><span><FolderKanban size={13}/> Projets</span><span><ListTodo size={13}/> Tâches</span><span><MessageCircle size={13}/> Messages</span><span><BookOpen size={13}/> Notes</span><span><Github size={13}/> GitHub</span></aside><div className="launch-dash-main"><div className="launch-dash-heading"><div><small>VOTRE ESPACE DE TRAVAIL</small><h3>Tout est au même endroit.</h3></div><span className="launch-avatar">N</span></div><div className="launch-metric-grid"><div><small>Projets</small><b><FolderKanban size={15}/> Organisés</b><i>Vos espaces de travail</i></div><div><small>Tâches</small><b><ListTodo size={15}/> Priorisées</b><i>Vos prochaines actions</i></div><div><small>Équipe</small><b><Users size={15}/> Connectée</b><i>Travail partagé</i></div></div><div className="launch-workflow-title">VOTRE FLUX DE TRAVAIL <span>APERÇU</span></div><div className="launch-flow"><div><i>01</i><b>Organiser</b><small>Projets & objectifs</small></div><span>→</span><div><i>02</i><b>Planifier</b><small>Tâches & priorités</small></div><span>→</span><div><i>03</i><b>Collaborer</b><small>Équipe & messages</small></div></div><div className="launch-dash-foot"><span><i/> Vos outils réunis dans Nexora</span><b>WORK SMARTER · BUILD TOGETHER</b></div></div></div></div><div className="launch-float-card"><span><Zap size={15}/></span><div><b>Un espace, une vision claire</b><small>Vos informations restent organisées.</small></div></div></div>
 </section>
 <section className="launch-intro"><div className="launch-section-label">PENSÉ POUR AVANCER</div><h2>Moins de dispersion.<br/><span>Plus de maîtrise sur vos projets.</span></h2><p>Quand les idées, les fichiers et les conversations sont dispersés, il devient difficile de garder une vue d’ensemble. Nexora rassemble les éléments essentiels de votre travail pour vous aider à savoir quoi faire, où en est chaque projet et avec qui avancer.</p></section>
 <section className="public-features launch-features" id="features"><div className="public-section-title"><div className="launch-section-label">UNE PLATEFORME COMPLÈTE</div><h2>Vos outils essentiels.<br/><span>Un seul environnement.</span></h2><p>Chaque espace a un rôle précis et fonctionne avec les autres pour simplifier votre organisation quotidienne.</p></div><div className="public-feature-grid launch-feature-grid">
 <article><div><FolderKanban/></div><h3>Gestion de projets</h3><p>Créez vos espaces, décrivez vos objectifs et gardez les informations importantes réunies au même endroit.</p><small>STRUCTURER · SUIVRE · AVANCER</small></article>
 <article><div><ListTodo/></div><h3>Tâches & priorités</h3><p>Découpez vos projets en actions, suivez leur statut et gardez les échéances visibles.</p><small>PLANIFIER · PRIORISER · TERMINER</small></article>
 <article><div><Users/></div><h3>Équipes & collaboration</h3><p>Créez des équipes, invitez des membres et partagez le suivi des tâches avec les personnes concernées.</p><small>INVITER · RÉPARTIR · COORDONNER</small></article>
 <article><div><MessageCircle/></div><h3>Communication intégrée</h3><p>Échangez dans le chat global ou poursuivez une discussion privée directement dans Nexora.</p><small>ÉCHANGER · RÉPONDRE · PARTAGER</small></article>
 <article><div><BookOpen/></div><h3>Notes & documents</h3><p>Centralisez vos idées, comptes rendus et informations utiles, puis reliez-les à vos projets.</p><small>NOTER · CLASSER · RETROUVER</small></article>
 <article><div><Github/></div><h3>Intégration GitHub</h3><p>Retrouvez les dépôts auxquels votre compte a accès et associez le code à vos projets.</p><small>CONNECTER · CONSULTER · CONSTRUIRE</small></article>
 <article><div><Search/></div><h3>Recherche centralisée</h3><p>Retrouvez projets, tâches, notes, publications et profils depuis le centre professionnel.</p><small>RECHERCHER · FILTRER · ACCÉDER</small></article>
 <article><div><ShieldCheck/></div><h3>Compte & notifications</h3><p>Gérez votre profil, consultez vos notifications et retrouvez les échanges avec le support.</p><small>GÉRER · ÊTRE INFORMÉ · SÉCURISER</small></article></div></section>
 <section className="launch-workflow" id="workflow"><div><div className="launch-section-label">UNE PRISE EN MAIN SIMPLE</div><h2>De votre première idée<br/><span>à un projet bien organisé.</span></h2><p>Créez votre espace, structurez votre travail, invitez vos collaborateurs et suivez l’évolution de vos actions depuis une interface unique.</p><button className="button-primary" onClick={onLogin}>Créer mon espace <ArrowUpRight size={15}/></button></div><div className="launch-steps"><article><b>01</b><div><h3>Créez votre compte</h3><p>Inscrivez-vous avec votre adresse e-mail ou connectez-vous via GitHub.</p></div></article><article><b>02</b><div><h3>Organisez vos projets</h3><p>Ajoutez vos projets, notes et tâches, puis définissez les prochaines étapes.</p></div></article><article><b>03</b><div><h3>Invitez votre équipe</h3><p>Créez une équipe et invitez les membres avec lesquels vous souhaitez collaborer.</p></div></article><article><b>04</b><div><h3>Suivez votre progression</h3><p>Retrouvez vos activités, messages, notifications et ressources dans votre espace.</p></div></article></div></section>
 <section className="launch-community"><div className="launch-community-icon"><MessageCircle size={25}/></div><div><div className="launch-section-label">RESTONS CONNECTÉS</div><h2>Suivez l’actualité de Nexora.</h2><p>Rejoignez la chaîne WhatsApp officielle pour retrouver les annonces, nouveautés et informations partagées autour de Nexora.</p></div><a href={channel} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Rejoindre la chaîne WhatsApp <ArrowUpRight size={15}/></a></section>
 <section className="public-plans launch-plans" id="plans"><div><div className="launch-section-label">CHOISISSEZ VOTRE ACCÈS</div><h2>Commencez simplement.<br/>Évoluez à votre rythme.</h2><p>Créez un compte Free pour découvrir l’espace Nexora. L’accès Premium peut être demandé depuis votre compte et reste soumis à l’activation par l’administration.</p></div><div className="plan-card"><span>POUR DÉMARRER</span><h3>Free</h3><p>Un espace pour organiser votre travail et découvrir les outils Nexora.</p><ul><li><Check size={14}/> Projets et tâches</li><li><Check size={14}/> Notes personnelles</li><li><Check size={14}/> Connexion GitHub</li><li><Check size={14}/> Accès à l’espace de travail</li></ul><button className="button-primary" onClick={onLogin}>Commencer gratuitement <ArrowUpRight size={14}/></button></div><div className="plan-card premium"><span><Sparkles size={12}/> ACCÈS PREMIUM</span><h3>Premium</h3><p>Un accès complémentaire attribué par l’administration selon les conditions communiquées dans Nexora.</p><ul><li><Check size={14}/> Badge Premium sur le profil</li><li><Check size={14}/> Accès activé depuis l’administration</li><li><Check size={14}/> Notifications liées à votre accès</li></ul><button className="button-secondary premium-support-link" onClick={onLogin}>Découvrir Premium</button></div></section>
 <section className="launch-faq" id="faq"><div className="launch-section-label">QUESTIONS FRÉQUENTES</div><h2>Tout savoir avant de commencer.</h2><div className="launch-faq-grid"><article><h3>Nexora est-il réservé aux entreprises ?</h3><p>Non. Nexora peut être utilisé pour organiser des projets personnels, des études, des activités d’équipe ou des projets professionnels.</p></article><article><h3>Comment créer un compte ?</h3><p>Cliquez sur « Commencer gratuitement », puis inscrivez-vous avec votre adresse e-mail ou utilisez la connexion GitHub.</p></article><article><h3>Dois-je connecter GitHub ?</h3><p>Non. La connexion GitHub est facultative et sert à consulter vos dépôts accessibles et à les associer à vos projets.</p></article><article><h3>Comment rejoindre une équipe ?</h3><p>Un membre autorisé peut vous inviter. Vous pourrez ensuite retrouver les éléments partagés dans votre espace.</p></article><article><h3>Comment demander Premium ?</h3><p>Connectez-vous à Nexora et utilisez la rubrique Support pour envoyer votre demande. L’accès est activé manuellement.</p></article><article><h3>Où suivre les nouveautés ?</h3><p>Rejoignez la chaîne WhatsApp Nexora grâce au lien officiel affiché sur cette page.</p></article></div></section></main>
 <footer className="public-footer launch-footer"><a className="brand" href="#top"><span className="brand-symbol">n</span>Nexora</a><span>Organisez. Collaborez. Construisez.</span><a href={channel} target="_blank" rel="noopener noreferrer">Chaîne WhatsApp <ArrowUpRight size={13}/></a><small>© 2026 Nexora</small></footer></div>;
}

function AuthGate({children}:{children:(session:any)=>ReactNode}) {
  const [session,setSession] = useState<any>(null);
  const [showAuth,setShowAuth] = useState(false);
  const [loading,setLoading] = useState(true);
  const [mode,setMode] = useState<'login'|'signup'>('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  useEffect(()=>{
    if(!supabase){setLoading(false);return;}
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setLoading(false);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);
  const submit=async(e:FormEvent)=>{
    e.preventDefault(); if(!supabase)return; setBusy(true);setError('');setNotice('');
    const result=mode==='login'
      ? await supabase.auth.signInWithPassword({email,password})
      : await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}});
    if(result.error)setError(result.error.message);
    else if(mode==='signup'&&!result.data.session)setNotice('Vérifiez votre boîte mail pour confirmer votre adresse.');
    setBusy(false);
  };
  const resetPassword=async()=>{
    if(!supabase||!email.trim()){setError('Saisissez d’abord votre adresse e-mail.');return;}
    setBusy(true);setError('');setNotice('');
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});
    if(error)setError(error.message);else setNotice('Un lien de réinitialisation a été envoyé si cette adresse correspond à un compte.');
    setBusy(false);
  };
  const github=async()=>{
    if(!supabase)return;setBusy(true);setError('');
    const {error}=await supabase.auth.signInWithOAuth({
      provider:'github',
      options:{redirectTo:window.location.origin,scopes:'read:user user:email repo'}
    });
    if(error){setError(error.message);setBusy(false);}
  };
  if(loading)return <div className="loading-screen"><div className="brand-symbol">n</div><span>Préparation de Nexora</span></div>;
  if(session)return <>{children(session)}</>;
  if(!showAuth)return <PublicHome onLogin={()=>setShowAuth(true)}/>;
  return <div className="auth-page">
    <div className="auth-backdrop"><div className="auth-orb orb-a"/><div className="auth-orb orb-b"/><div className="auth-grid"/></div>
    <a className="brand auth-logo" href="/"><span className="brand-symbol">n</span><span>Nexora</span></a>
    <div className="auth-layout">
      <section className="auth-pitch">
        <div className="eyebrow"><span className="eyebrow-dot"/> VOTRE ESPACE DE TRAVAIL</div>
        <h1>Le travail avance.<br/><span>Les idées prennent forme.</span></h1>
        <p>Un espace unique pour piloter vos projets, organiser vos tâches et connecter votre code à vos objectifs.</p>
        <div className="auth-points"><span><CheckCircle2 size={16}/> Projets et tâches centralisés</span><span><CheckCircle2 size={16}/> Connexion GitHub</span><span><CheckCircle2 size={16}/> Espace sécurisé</span></div>
        <div className="auth-preview"><div className="preview-head"><span>APERÇU DE L’ESPACE</span><span className="preview-live"><i/> EN DIRECT</span></div><div className="preview-metrics"><div><small>Projets actifs</small><b>08</b><span>+2 ce mois</span></div><div><small>Tâches suivies</small><b>24</b><span>6 terminées</span></div><div><small>Progression</small><b>76%</b><span>Cette semaine</span></div></div><div className="preview-line"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div></div>
      </section>
      <section className="auth-card">
        <div className="auth-card-heading"><span className="auth-kicker">{mode==='login'?'BON RETOUR':'BIENVENUE SUR NEXORA'}</span><h2>{mode==='login'?'Connectez-vous.':'Créez votre compte.'}</h2><p>{mode==='login'?'Retrouvez vos projets exactement là où vous les avez laissés.':'Votre espace de travail commence ici.'}</p></div>
        <button className="github-auth" onClick={github} disabled={busy}><Github size={18}/> Continuer avec GitHub <ArrowUpRight size={15}/></button>
        <div className="auth-divider"><span/>OU AVEC VOTRE E-MAIL<span/></div>
        <form onSubmit={submit} className="auth-form">
          <label>Adresse e-mail<input type="email" placeholder="vous@exemple.com" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
          <label>Mot de passe<input type="password" placeholder="8 caractères minimum" autoComplete={mode==='login'?'current-password':'new-password'} minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/></label>
          {error&&<div className="form-message error">{error}</div>}{notice&&<div className="form-message success">{notice}</div>}
          <button className="button-primary auth-submit" disabled={busy}>{busy?'Connexion…':mode==='login'?'Se connecter':'Créer mon compte'}<ArrowUpRight size={16}/></button>
          {mode==='login'&&<button type="button" className="text-link" style={{justifySelf:'end'}} onClick={resetPassword} disabled={busy}>Mot de passe oublié ?</button>}
        </form>
        <p className="auth-switch">{mode==='login'?'Vous n’avez pas encore de compte ?':'Vous avez déjà un compte ?'} <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setNotice('')}}>{mode==='login'?'Créer un compte':'Se connecter'}</button></p>
        <div className="auth-footnote"><ShieldCheck size={13}/> Connexion sécurisée par Supabase Auth</div>
      </section>
    </div>
    <footer className="auth-footer"><span>© 2026 Nexora</span><span>Organisez. Collaborez. Construisez.</span><a href="mailto:support@nexora.app">Besoin d’aide ?</a></footer>
  </div>;
}


function DevToolsPage({projects,notes}:{projects:Project[];notes:Note[]}) {
  const [tool,setTool]=useState<'editor'|'json'|'jwt'|'base64'|'uuid'|'time'|'api'|'files'|'console'|'sql'|'assistant'>('editor');
  const [code,setCode]=useState(`// Bienvenue dans Nexora DevTools
// Écrivez et préparez vos extraits de code ici.

const greet = (name: string) => {
  return \`Bonjour, \${name} !\`;
};

console.log(greet("Nexora"));
`);
  const [codeAnalysis,setCodeAnalysis]=useState('');
  const [json,setJson]=useState('{"nexora":{"status":"ready","features":["editor","json","api"]}}');
  const [jwt,setJwt]=useState('');
  const [base,setBase]=useState('Nexora DevTools');
  const [baseMode,setBaseMode]=useState<'encode'|'decode'>('encode');
  const [stamp,setStamp]=useState(String(Math.floor(Date.now()/1000)));
  const [apiUrl,setApiUrl]=useState('https://api.github.com');
  const [apiMethod,setApiMethod]=useState('GET');
  const [apiBody,setApiBody]=useState('');
  const [apiHeaders,setApiHeaders]=useState('{\n  "Accept": "application/json"\n}');
  const [apiParams,setApiParams]=useState('{}');
  const [apiTimeout,setApiTimeout]=useState('15000');
  const [apiDuration,setApiDuration]=useState<number|null>(null);
  const [apiResponseHeaders,setApiResponseHeaders]=useState('');
  const [apiHistory,setApiHistory]=useState<{method:string;url:string;status:string;duration:number;at:string}[]>([]);
  const [apiResult,setApiResult]=useState('');
  const [apiBusy,setApiBusy]=useState(false);
  const [output,setOutput]=useState('');
  const [uuid,setUuid]=useState('');
  const [copied,setCopied]=useState(false);
  const [selectedFile,setSelectedFile]=useState('');
  const [consoleText,setConsoleText]=useState('');
  const [sql,setSql]=useState('SELECT id, name, created_at\nFROM nexora_projects\nORDER BY created_at DESC;');
  const [assistantQuestion,setAssistantQuestion]=useState('');
  const [assistantMessages,setAssistantMessages]=useState<{role:'user'|'assistant';text:string}[]>([{role:'assistant',text:'Bonjour ! Je suis Nexora Guide. Je réponds aux questions sur le fonctionnement de Nexora : projets, tâches, notes, équipes, GitHub, Premium, notifications, support et DevTools.'}]);
  const answerSiteQuestion=(question:string)=>{const q=question.toLowerCase();if(/premium|abonnement|offre|prix/.test(q))return 'Nexora propose une offre gratuite et une offre Premium. L’accès Premium est activé manuellement par l’administration. Pour le demander, ouvrez Support et envoyez une demande. Les avantages affichés comprennent la collaboration avancée, les analyses approfondies et les automatisations.';if(/projet|créer.*projet/.test(q))return 'Ouvrez Projets, puis utilisez le bouton de création. Donnez un nom, une description facultative et associez éventuellement un dépôt GitHub ou une équipe. Vous retrouverez ensuite le projet dans votre espace.';if(/tâche|tache|échéance|priorité/.test(q))return 'Ouvrez Tâches ou le projet concerné, puis ajoutez une tâche. Vous pouvez choisir son projet, sa priorité et son échéance. Son statut peut être À faire, En cours ou Terminée.';if(/note|document/.test(q))return 'Ouvrez Notes & documents et créez une note. Vous pouvez lui donner un titre, écrire son contenu et l’associer à un projet ou la garder personnelle.';if(/équipe|invitation|membre/.test(q))return 'Dans Équipe, créez ou sélectionnez une équipe. Les propriétaires et administrateurs peuvent inviter un membre par adresse e-mail et choisir son rôle. Les invitations sont valables 7 jours.';if(/github|dépôt|repo/.test(q))return 'La page Dépôts GitHub permet de consulter les dépôts accessibles après connexion GitHub. Dans un projet, vous pouvez associer un dépôt. Si la liste est vide, vérifiez la connexion GitHub dans Paramètres.';if(/notification|alerte/.test(q))return 'Ouvrez Notifications pour lire les messages envoyés par Nexora ou les réponses du support. Les notifications non lues peuvent être marquées comme lues.';if(/support|aide|réponse/.test(q))return 'Ouvrez Support, saisissez un objet et décrivez votre demande. L’administration peut répondre depuis sa console et sa réponse apparaît dans vos notifications.';if(/devtool|outil|api|json|jwt|sql|éditeur|éditeur/.test(q))return 'DevTools regroupe un éditeur de code local, un formateur JSON, un décodeur JWT (sans vérification de signature), un encodeur Base64, un générateur UUID, un convertisseur de timestamp, un testeur API, un explorateur de projets et notes, une console de diagnostic et un espace de préparation SQL. Les scripts et requêtes SQL ne sont pas exécutés ici.';if(/compte|mot de passe|connexion|connecter/.test(q))return 'Vous pouvez vous connecter avec votre adresse e-mail et votre mot de passe, ou avec GitHub. Dans Paramètres, vous retrouvez les informations du compte et les connexions. Le lien « Mot de passe oublié » permet de demander une réinitialisation.';if(/sécurité|données|confidentialité/.test(q))return 'Nexora utilise Supabase Auth et des règles d’accès côté base de données. Ne partagez jamais vos mots de passe, clés privées, jetons ou secrets dans les outils de diagnostic ou dans le chat.';return 'Je peux aider uniquement sur Nexora et ses fonctionnalités. Posez une question sur les projets, tâches, notes, équipes, GitHub, Premium, notifications, support, compte ou DevTools. Pour un problème personnel de compte, contactez le support depuis Nexora.'};
  const askSiteAssistant=(event:FormEvent)=>{event.preventDefault();const question=assistantQuestion.trim();if(!question)return;setAssistantMessages(items=>[...items,{role:'user',text:question},{role:'assistant',text:answerSiteQuestion(question)}]);setAssistantQuestion('');};
  const tools=[['editor','Code Studio','Code'],['api','API Studio','Globe'],['console','Diagnostics','Activity'],['files','GitHub & projets','FolderGit2'],['sql','Database Studio','Database'],['json','JSON','Braces'],['jwt','JWT','KeyRound'],['base64','Base64','Binary'],['uuid','UUID','Fingerprint'],['time','Timestamp','Clock3'],['assistant','Nexora Guide','Sparkles']];
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setCopied(true);window.setTimeout(()=>setCopied(false),1500);}catch{setOutput('Copie indisponible dans ce navigateur.');}};
  const formatJson=()=>{try{const parsed=JSON.parse(json);setOutput(JSON.stringify(parsed,null,2));}catch(e){setOutput('JSON invalide : '+(e instanceof Error?e.message:'erreur de syntaxe'));}};
  const decodeJwt=()=>{try{const part=jwt.trim().split('.')[1];if(!part)throw new Error('Format JWT incomplet');const normalized=part.replace(/-/g,'+').replace(/_/g,'/');const decoded=decodeURIComponent(Array.from(atob(normalized.padEnd(Math.ceil(normalized.length/4)*4,'='))).map(c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0')).join(''));setOutput(JSON.stringify(JSON.parse(decoded),null,2));}catch(e){setOutput('Impossible de décoder ce JWT : '+(e instanceof Error?e.message:'format invalide'));}};
  const convertBase=()=>{try{if(baseMode==='encode')setOutput(btoa(unescape(encodeURIComponent(base))));else setOutput(decodeURIComponent(escape(atob(base.trim()))));}catch{setOutput('Valeur Base64 invalide ou encodage non pris en charge.');}};
  const generateUuid=()=>{const value=crypto.randomUUID();setUuid(value);setOutput(value);};
  const analyzeCode=()=>{const pairs:[string,string][]=[['(',')'],['[',']'],['{','}']];const stack:string[]=[];let quote='';let escaped=false;for(let i=0;i<code.length;i++){const ch=code[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue;}if(['(','[','{'].includes(ch))stack.push(ch);else if([')',']','}'].includes(ch)){const expected=pairs.find(p=>p[1]===ch)?.[0];if(stack.pop()!==expected){setCodeAnalysis('Structure incohérente : vérifiez les parenthèses, crochets et accolades.');return;}}}setCodeAnalysis(stack.length?'Structure incomplète : '+stack.length+' délimiteur(s) ouvert(s).':'Structure des délimiteurs cohérente. Ceci ne remplace pas un compilateur.');};
  const exportRequestTemplate=()=>{try{const params=JSON.parse(apiParams||'{}');const template={name:'Requête Nexora',method:apiMethod,url:apiUrl,params,timeoutMs:Number(apiTimeout)||15000};copy(JSON.stringify(template,null,2));}catch{setApiResult('Impossible de préparer le modèle : vérifiez le JSON des paramètres.');}};
  const convertTime=()=>{const n=Number(stamp);if(!Number.isFinite(n)){setOutput('Saisissez un timestamp valide.');return;}const ms=String(stamp).length<=10?n*1000:n;const d=new Date(ms);setOutput(Number.isNaN(d.getTime())?'Timestamp invalide':d.toISOString()+'\n'+d.toLocaleString('fr-FR'));};
  const testApi=async()=>{
    setApiBusy(true);setApiResult('Requête en cours…');setApiResponseHeaders('');setApiDuration(null);
    const started=Date.now();const controller=new AbortController();const timeout=Math.min(60000,Math.max(1000,Number(apiTimeout)||15000));
    const timer=window.setTimeout(()=>controller.abort(),timeout);
    try{
      const headers=JSON.parse(apiHeaders||'{}');const params=JSON.parse(apiParams||'{}');
      if(!headers||Array.isArray(headers)||typeof headers!=='object')throw new Error('Les en-têtes doivent être un objet JSON.');
      if(!params||Array.isArray(params)||typeof params!=='object')throw new Error('Les paramètres doivent être un objet JSON.');
      const url=new URL(apiUrl);Object.entries(params).forEach(([key,value])=>{if(value!==null&&value!==undefined)url.searchParams.set(key,String(value));});
      const response=await fetch(url.toString(),{method:apiMethod,headers:headers as Record<string,string>,...(['POST','PUT','PATCH'].includes(apiMethod)?{body:apiBody||'{}'}:{}),credentials:'omit',mode:'cors',signal:controller.signal});
      const body=await response.text();const duration=Date.now()-started;setApiDuration(duration);
      let formatted=body;try{formatted=JSON.stringify(JSON.parse(body),null,2);}catch{}
      const responseHeaders=Array.from(response.headers.entries()).map(([k,v])=>`${k}: ${v}`).join('\n');setApiResponseHeaders(responseHeaders||'En-têtes non exposés par le serveur.');
      const status=`${response.status} ${response.statusText}`;setApiResult(`HTTP ${status} · ${duration} ms\n\n${formatted.slice(0,16000)}`);
      setApiHistory(items=>[{method:apiMethod,url:url.toString(),status,duration,at:new Date().toLocaleTimeString('fr-FR')},...items].slice(0,12));
    }catch(e){const duration=Date.now()-started;setApiDuration(duration);setApiResult((e instanceof Error&&e.name==='AbortError'?'Délai dépassé : la requête a été interrompue.':'Échec de la requête : '+(e instanceof Error?e.message:'erreur réseau'))+'\nVérifiez les données JSON, l’URL, le CORS et la disponibilité du serveur.');}
    finally{window.clearTimeout(timer);setApiBusy(false);}
  };
  return <section className="devtools-page">
    <div className="page-heading"><div><div className="eyebrow">ENVIRONNEMENT DE DÉVELOPPEMENT</div><h1>DevTools <span className="devtools-version">BETA</span></h1><p>Une boîte à outils intégrée pour inspecter, formater et tester vos données.</p></div></div>
    <div className="devtools-banner"><div className="devtools-banner-icon"><Terminal size={20}/></div><div><b>Nexora Developer Workspace</b><p>Outils côté navigateur · Aucun code exécuté sur le serveur · Vos entrées restent dans cette session.</p></div><span className="devtools-online"><i/> PRÊT</span></div>
    <div className="devtools-layout"><aside className="devtools-tools"><small>OUTILS DISPONIBLES</small>{tools.map(([id,label,icon])=><button key={id} className={tool===id?'active':''} onClick={()=>{setTool(id as any);setOutput('')}}><Code2 size={15}/><span>{label}</span>{tool===id&&<ChevronRight size={14}/>}</button>)}</aside>
    <div className="devtools-workspace">
      {tool==='editor'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>Code Studio</b><small>Éditeur local · préparation et contrôle structurel</small></div><span className="devtool-language">TS / JS</span></div><textarea className="devtool-editor" spellCheck={false} value={code} onChange={e=>{setCode(e.target.value);setCodeAnalysis('')}} aria-label="Éditeur de code"/><div className="devtool-actions"><span>{code.split('\n').length} lignes · exécution désactivée</span><button className="button-secondary compact" onClick={analyzeCode}><CheckCircle2 size={13}/>Analyser la structure</button><button className="button-secondary compact" onClick={()=>copy(code)}><Copy size={13}/>{copied?'Copié':'Copier le code'}</button></div>{codeAnalysis&&<div className="devtool-hint"><Activity size={14}/>{codeAnalysis}</div>}<div className="devtool-hint"><ShieldCheck size={14}/> Pas d’exécution de scripts ni de compilation dans le navigateur.</div></div>}
      {tool==='json'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>JSON Formatter & Validator</b><small>Valider et mettre en forme des données JSON</small></div><Braces size={18}/></div><textarea className="devtool-input-code" value={json} onChange={e=>setJson(e.target.value)} spellCheck={false}/><div className="devtool-actions"><button className="button-primary" onClick={formatJson}>Valider et formater</button><button className="button-secondary compact" onClick={()=>{setJson('');setOutput('')}}>Effacer</button></div>{output&&<pre className="devtool-output">{output}</pre>}</div>}
      {tool==='jwt'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>JWT Decoder</b><small>Lecture locale de l’en-tête et du payload</small></div><KeyRound size={18}/></div><textarea className="devtool-input-code" value={jwt} onChange={e=>setJwt(e.target.value)} placeholder="Collez un JWT ici…" spellCheck={false}/><div className="devtool-hint"><ShieldCheck size={14}/> Le décodage ne vérifie pas la signature. Ne collez jamais de jeton secret ou de production.</div><div className="devtool-actions"><button className="button-primary" onClick={decodeJwt}>Décoder le payload</button></div>{output&&<pre className="devtool-output">{output}</pre>}</div>}
      {tool==='base64'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>Encodeur / décodeur Base64</b><small>Conversion de texte dans les deux sens</small></div><Binary size={18}/></div><div className="devtool-tabs"><button className={baseMode==='encode'?'active':''} onClick={()=>setBaseMode('encode')}>Encoder</button><button className={baseMode==='decode'?'active':''} onClick={()=>setBaseMode('decode')}>Décoder</button></div><textarea className="devtool-input-code" value={base} onChange={e=>setBase(e.target.value)}/><div className="devtool-actions"><button className="button-primary" onClick={convertBase}>Convertir</button></div>{output&&<pre className="devtool-output">{output}</pre>}</div>}
      {tool==='uuid'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>UUID Generator</b><small>Génération d’identifiants UUID v4 dans le navigateur</small></div><Fingerprint size={18}/></div><div className="devtool-uuid">{uuid||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'}</div><div className="devtool-actions"><button className="button-primary" onClick={generateUuid}>Générer un UUID</button>{uuid&&<button className="button-secondary compact" onClick={()=>copy(uuid)}><Copy size={13}/>Copier</button>}</div></div>}
      {tool==='time'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>Timestamp Converter</b><small>Convertir un timestamp Unix en date locale</small></div><Clock3 size={18}/></div><label className="devtool-label">Timestamp (secondes ou millisecondes)<input value={stamp} onChange={e=>setStamp(e.target.value)} /></label><div className="devtool-actions"><button className="button-primary" onClick={convertTime}>Convertir</button><button className="button-secondary compact" onClick={()=>setStamp(String(Date.now()))}>Timestamp actuel</button></div>{output&&<pre className="devtool-output">{output}</pre>}</div>}
      {tool==='files'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>GitHub & espace projets</b><small>Projets et dépôts liés à votre compte Nexora</small></div><FolderGit2 size={18}/></div><div className="devtool-file-layout"><div className="devtool-file-tree"><b><FolderGit2 size={13}/> Projets ({projects.length})</b>{projects.map(p=><button key={p.id} className={selectedFile===p.id?'active':''} onClick={()=>setSelectedFile(p.id)}><FolderGit2 size={13}/>{p.name}</button>)}<b><FileText size={13}/> Notes ({notes.length})</b>{notes.map(n=><button key={n.id} className={selectedFile===n.id?'active':''} onClick={()=>setSelectedFile(n.id)}><FileText size={13}/>{n.title}</button>)}</div><div className="devtool-file-preview">{(()=>{const p=projects.find(x=>x.id===selectedFile);const n=notes.find(x=>x.id===selectedFile);return p?<><b>{p.name}</b><small>Projet · {p.status}</small><p>{p.description||'Aucune description.'}</p>{p.github_repo_full_name?<><small>Dépôt : {p.github_repo_full_name}</small><a className="devtool-repo-link" href={'https://github.com/'+p.github_repo_full_name} target="_blank" rel="noopener noreferrer"><Github size={13}/>Ouvrir sur GitHub <ArrowUpRight size={12}/></a></>:<small>Aucun dépôt GitHub associé.</small>}</>:n?<><b>{n.title}</b><small>Note · {new Date(n.created_at).toLocaleString('fr-FR')}</small><p>{n.body||'Note vide.'}</p></>:<><b>Votre espace de travail</b><p>Sélectionnez un projet ou une note. Les dépôts sont ouverts sur GitHub dans un nouvel onglet.</p></>})()}</div></div><div className="devtool-hint"><ShieldCheck size={14}/> Lecture seule : cette vue ne modifie ni les dépôts GitHub ni les fichiers du compte.</div></div>}
      {tool==='console'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>Diagnostic Center</b><small>Analyse locale des journaux collés manuellement</small></div><Activity size={18}/></div><textarea className="devtool-input-code" value={consoleText} onChange={e=>setConsoleText(e.target.value)} placeholder={'[INFO] Application démarrée\\n[WARN] Exemple d’avertissement\\n[ERROR] Collez ici un message d’erreur…'} spellCheck={false}/><div className="devtool-diagnostic-stats"><div><b>{consoleText.split('\\n').filter(x=>/error|fatal|exception/i.test(x)).length}</b><span>Erreurs</span></div><div><b>{consoleText.split('\\n').filter(x=>/warn|warning/i.test(x)).length}</b><span>Alertes</span></div><div><b>{consoleText.split('\\n').filter(Boolean).length}</b><span>Lignes</span></div></div><div className="devtool-actions"><span>Détection par mots-clés · analyse manuelle</span><button className="button-secondary compact" onClick={()=>copy(consoleText)}><Copy size={13}/>Copier les logs</button><button className="button-secondary compact" onClick={()=>setConsoleText('')}>Effacer</button></div><div className="devtool-hint"><ShieldCheck size={14}/> Ne capture pas automatiquement les logs du navigateur ou du serveur. Masquez les secrets et données personnelles avant de coller des logs.</div></div>}
      {tool==='assistant'&&<div className="devtool-panel devtool-assistant"><div className="devtool-panel-head"><div><b>Nexora Guide</b><small>Assistant dédié aux fonctionnalités du site</small></div><Sparkles size={18}/></div><div className="devtool-hint"><ShieldCheck size={14}/> Réponses limitées à la documentation et aux fonctions Nexora. Pas d’accès à vos secrets ni à vos données privées.</div><div className="devtool-chat-history">{assistantMessages.map((m,i)=><div key={i} className={'devtool-chat-message '+m.role}><b>{m.role==='assistant'?'Nexora Guide':'Vous'}</b><p>{m.text}</p></div>)}</div><form className="devtool-chat-form" onSubmit={askSiteAssistant}><input value={assistantQuestion} onChange={e=>setAssistantQuestion(e.target.value)} placeholder="Posez une question sur Nexora…" maxLength={700}/><button className="button-primary" disabled={!assistantQuestion.trim()}>Envoyer <ArrowUpRight size={13}/></button></form><div className="devtool-actions"><span>Assistant local · Réponses sur Nexora uniquement</span><button className="button-secondary compact" onClick={()=>setAssistantMessages([{role:'assistant',text:'Bonjour ! Je suis Nexora Guide. Je réponds aux questions sur le fonctionnement de Nexora : projets, tâches, notes, équipes, GitHub, Premium, notifications, support et DevTools.'}])}>Effacer la conversation</button></div></div>}
      {tool==='sql'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>Database Studio</b><small>Préparer, organiser et copier des requêtes SQL</small></div><Database size={18}/></div><div className="devtool-tabs"><button onClick={()=>setSql('SELECT id, name, created_at\\nFROM nexora_projects\\nORDER BY created_at DESC;')}>SELECT modèle</button><button onClick={()=>setSql("SELECT table_name\\nFROM information_schema.tables\\nWHERE table_schema = 'public'\\nORDER BY table_name;")}>Lister les tables</button><button onClick={()=>setSql('SELECT now() AS server_time;')}>Heure serveur</button></div><textarea className="devtool-input-code" value={sql} onChange={e=>setSql(e.target.value)} spellCheck={false}/><div className="devtool-actions"><span>Édition · exécution désactivée</span><button className="button-secondary compact" onClick={()=>copy(sql)}><Copy size={13}/>Copier SQL</button></div><div className="devtool-hint"><ShieldCheck size={14}/> Aucun accès SQL direct depuis le navigateur. Les requêtes ne sont pas exécutées ici : utilisez des migrations revues et des politiques RLS.</div></div>}
      {tool==='api'&&<div className="devtool-panel"><div className="devtool-panel-head"><div><b>API Studio</b><small>Requêtes HTTP, paramètres, en-têtes et historique local</small></div><Globe size={18}/></div><div className="devtool-api-row"><select value={apiMethod} onChange={e=>setApiMethod(e.target.value)}>{['GET','POST','PUT','PATCH','DELETE'].map(m=><option key={m}>{m}</option>)}</select><input value={apiUrl} onChange={e=>setApiUrl(e.target.value)} placeholder="https://api.example.com/endpoint"/></div><div className="devtool-api-config"><label>Query params · JSON<textarea className="devtool-input-code" rows={4} value={apiParams} onChange={e=>setApiParams(e.target.value)} spellCheck={false}/></label><label>Headers · JSON<textarea className="devtool-input-code" rows={4} value={apiHeaders} onChange={e=>setApiHeaders(e.target.value)} spellCheck={false}/></label></div>{['POST','PUT','PATCH'].includes(apiMethod)&&<label className="devtool-label">Body<textarea className="devtool-input-code" value={apiBody} onChange={e=>setApiBody(e.target.value)} placeholder='{"example":true}' spellCheck={false}/></label>}<div className="devtool-api-controls"><label>Délai max (ms)<input type="number" min="1000" max="60000" value={apiTimeout} onChange={e=>setApiTimeout(e.target.value)}/></label><button className="button-primary" disabled={apiBusy||!apiUrl.trim()} onClick={testApi}>{apiBusy?'Requête…':'Envoyer'} <ArrowUpRight size={13}/></button></div><div className="devtool-hint"><ShieldCheck size={14}/> Les cookies ne sont pas envoyés. N’enregistrez pas de clés privées ou de jetons dans cet espace. Le navigateur applique les règles CORS.</div>{apiResult&&<><div className="devtool-result-meta"><b>Réponse</b>{apiDuration!==null&&<span>{apiDuration} ms</span>}</div><pre className="devtool-output">{apiResult}</pre><details className="devtool-details"><summary>En-têtes de réponse</summary><pre>{apiResponseHeaders||'Aucun en-tête disponible.'}</pre></details></>}<div className="devtool-actions"><span>Modèle partageable · sans en-têtes ni secrets</span><button className="button-secondary compact" onClick={exportRequestTemplate}><Copy size={13}/>Copier le modèle de requête</button></div>{apiHistory.length>0&&<div className="devtool-history"><div className="devtool-result-meta"><b>Historique récent</b><button className="button-secondary compact" onClick={()=>setApiHistory([])}>Effacer</button></div>{apiHistory.map((h,i)=><div className="devtool-history-row" key={i}><b>{h.method}</b><span>{h.url}</span><small>{h.status} · {h.duration} ms · {h.at}</small></div>)}<button className="button-secondary compact" onClick={()=>copy(JSON.stringify(apiHistory,null,2))}><Copy size={13}/> Copier l’historique</button></div>}</div>}
    </div></div>
  </section>;
}

function AppShell({session}:{session:any}) {
  const [page,setPage]=useState<Page>(()=>{const key=window.location.hash.replace('#/','') as Page;return ['overview','projects','tasks','calendar','notes','github','devtools','team','support','notifications' ,'settings','admin','professional'].includes(key)?key:'overview';});
  const [mobileNav,setMobileNav]=useState(false);
  const [projects,setProjects]=useState<Project[]>([]);
  const [tasks,setTasks]=useState<Task[]>([]);
  const [notes,setNotes]=useState<Note[]>([]);
  const [repos,setRepos]=useState<Repo[]>([]);
  const [githubToken,setGithubToken]=useState<string|null>(session?.provider_token??null);
  const [repoLoading,setRepoLoading]=useState(false);
  const [repoError,setRepoError]=useState('');
  const [loading,setLoading]=useState(true);
  const [query,setQuery]=useState('');
  const [modal,setModal]=useState<'project'|'task'|'note'|null>(null);
  const [selectedProject,setSelectedProject]=useState('');
  const [projectName,setProjectName]=useState('');
  const [projectDescription,setProjectDescription]=useState('');
  const [projectRepo,setProjectRepo]=useState('');
  const [projectTeam,setProjectTeam]=useState('');
  const [taskTitle,setTaskTitle]=useState('');
  const [taskProject,setTaskProject]=useState('');
  const [taskPriority,setTaskPriority]=useState<'low'|'medium'|'high'>('medium');
  const [taskDue,setTaskDue]=useState('');
  const [noteTitle,setNoteTitle]=useState('');
  const [noteBody,setNoteBody]=useState('');
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [profileMenu,setProfileMenu]=useState(false);
  const isAdmin=userRole(session)==='admin';
  const [adminStats,setAdminStats]=useState<any>(null);
  const [adminError,setAdminError]=useState('');
  const [supportRequests,setSupportRequests]=useState<any[]>([]);
  const [notifications,setNotifications]=useState<any[]>([]);
  const [accounts,setAccounts]=useState<any[]>([]);
  const [accountQuery,setAccountQuery]=useState('');
  const [isPremium,setIsPremium]=useState(false);
  const [notificationEmail,setNotificationEmail]=useState('');
  const [notificationTitle,setNotificationTitle]=useState('Information Nexora');
  const [notificationMessage,setNotificationMessage]=useState('');
  const [supportSubject,setSupportSubject]=useState('Demande d’accès Premium');
  const [supportMessage,setSupportMessage]=useState('Bonjour, je souhaite obtenir l’accès Premium à 2 € par mois. Merci de me transmettre les modalités de paiement.');
  const [teams,setTeams]=useState<any[]>([]);
  const [teamMembers,setTeamMembers]=useState<any[]>([]);
  const [teamInvites,setTeamInvites]=useState<any[]>([]);
  const [teamName,setTeamName]=useState('');
  const [inviteEmail,setInviteEmail]=useState('');
  const [inviteRole,setInviteRole]=useState<'member'|'admin'>('member');
  const [activeTeam,setActiveTeam]=useState('');
  const [inviteLink,setInviteLink]=useState('');
  const user=session?.user;
  const [publicProfile,setPublicProfile]=useState<{display_name:string;avatar_url:string|null;bio:string}|null>(null);
  useEffect(()=>{
    if(!supabase||!user?.id){setPublicProfile(null);return;}
    const client=supabase;
    let active=true;
    const loadPublicProfile=async()=>{
      const {data}=await client.from('nexora_profiles').select('display_name,avatar_url,bio').eq('user_id',user.id).maybeSingle();
      if(active&&data)setPublicProfile(data);
    };
    void loadPublicProfile();
    const channel=client.channel('nexora-app-profile-'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'nexora_profiles',filter:'user_id=eq.'+user.id},()=>{void loadPublicProfile();}).subscribe();
    return()=>{active=false;client.removeChannel(channel);};
  },[user?.id]);
  const loadNotifications=useCallback(async()=>{if(!supabase||!user?.id)return;const {data,error}=await supabase.from('nexora_notifications').select('*').order('created_at',{ascending:false}).limit(100);if(!error)setNotifications(data||[]);},[user?.id]);
  useEffect(()=>{loadNotifications();},[loadNotifications]);
  useEffect(()=>{if(page!=='notifications')return;loadNotifications();const timer=window.setInterval(loadNotifications,15000);return()=>window.clearInterval(timer);},[page,loadNotifications]);
  useEffect(()=>{if(!supabase||!user?.id)return;supabase.from('nexora_user_entitlements').select('tier').eq('user_id',user.id).maybeSingle().then(({data,error}:any)=>{if(!error)setIsPremium(data?.tier==='premium');});},[user?.id]);
  const displayName=publicProfile?.display_name||user?.user_metadata?.full_name||user?.user_metadata?.name||user?.email?.split('@')[0]||'Utilisateur';
  const initials=displayName.slice(0,1).toUpperCase();
  const profileAvatar=publicProfile?.avatar_url||null;

  const loadData=useCallback(async()=>{
    if(!supabase||!user?.id){setLoading(false);return;}
    setLoading(true);
    const [p,t,n]=await Promise.all([
      supabase.from('nexora_projects').select('*').order('created_at',{ascending:false}),
      supabase.from('nexora_tasks').select('*').order('created_at',{ascending:false}),
      supabase.from('nexora_notes').select('*').order('created_at',{ascending:false})
    ]);
    if(!p.error)setProjects((p.data||[]) as Project[]);
    if(!t.error)setTasks((t.data||[]) as Task[]);
    if(!n.error)setNotes((n.data||[]) as Note[]);
    const tm=await supabase.from('nexora_team_members').select('team_id,role,nexora_teams(id,name,owner_id,created_at)').eq('user_id',user.id);
    if(!tm.error){const rows=(tm.data||[]).map((x:any)=>({...x.nexora_teams,role:x.role})).filter(Boolean);setTeams(rows);if(rows.length&&!activeTeam)setActiveTeam(rows[0].id);}
    setLoading(false);
  },[user?.id]);
  useEffect(()=>{loadData();},[loadData]);
  useEffect(()=>{if(isAdmin&&supabase){supabase.rpc('nexora_admin_overview').then(({data,error}:any)=>{if(error)setAdminError(error.message);else setAdminStats(data);});supabase.rpc('nexora_admin_list_accounts').then(({data,error}:any)=>{if(error)setAdminError(error.message);else setAccounts(data||[]);});supabase.from('nexora_support_requests').select('*').order('created_at',{ascending:false}).then(({data,error}:any)=>{if(!error)setSupportRequests(data||[]);else setAdminError(error.message);});}},[isAdmin]);
  useEffect(()=>{const token=new URLSearchParams(window.location.search).get('invite');if(token&&supabase&&user?.id){supabase.rpc('nexora_accept_invite',{p_token:token}).then(({data,error}:any)=>{if(error)setNotice('Invitation : '+error.message);else{setNotice('Invitation acceptée. Vous avez rejoint l’équipe.');window.history.replaceState({},'',window.location.pathname+'#/team');go('team');loadData();}});}},[user?.id]);
  useEffect(()=>{const sync=()=>{const key=window.location.hash.replace('#/','') as Page;if(['overview','projects','tasks','calendar','notes','github','devtools','team','support','notifications' ,'settings','admin','professional'].includes(key))setPage(key);};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
  useEffect(()=>{
    if(session?.provider_token)setGithubToken(session.provider_token);
  },[session?.provider_token]);
  const loadRepos=useCallback(async(token:string)=>{
    setRepoLoading(true);setRepoError('');
    try{
      const response=await fetch('https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization',{
        headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
      });
      if(!response.ok)throw new Error(response.status===401?'La connexion GitHub a expiré. Reconnectez GitHub.':'GitHub n’a pas pu charger vos dépôts.');
      const data=await response.json();setRepos(data as Repo[]);
    }catch(e){setRepoError(e instanceof Error?e.message:'Impossible de charger GitHub.');}
    finally{setRepoLoading(false);}
  },[]);
  useEffect(()=>{if(page==='github'&&githubToken&&repos.length===0)loadRepos(githubToken);},[page,githubToken,repos.length,loadRepos]);
  const connectGithub=async()=>{
    if(!supabase)return;setBusy(true);setRepoError('');
    const {error}=await supabase.auth.linkIdentity({provider:'github',options:{redirectTo:window.location.origin,scopes:'read:user user:email repo'}});
    if(error){setRepoError(error.message);setBusy(false);}
  };
  const signOut=async()=>{await supabase?.auth.signOut();};
  const createTeam=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase||!teamName.trim())return;setBusy(true);
    const {data,error}=await supabase.rpc('nexora_create_team',{p_name:teamName.trim()});
    if(error)setNotice(error.message);else{setTeamName('');setNotice('Équipe créée.');await loadData();setActiveTeam(data);}
    setBusy(false);
  };
  const createInvite=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase||!activeTeam||!inviteEmail.trim())return;setBusy(true);
    const {data,error}=await supabase.rpc('nexora_invite_member',{p_team_id:activeTeam,p_email:inviteEmail.trim(),p_role:inviteRole});
    if(error)setNotice(error.message);else{setInviteLink(window.location.origin+'/?invite='+encodeURIComponent(data));setNotice('Invitation créée. Partagez le lien avec la personne invitée.');setInviteEmail('');}
    setBusy(false);
  };
  const loadTeamDetails=async(id:string)=>{
    if(!supabase)return;setActiveTeam(id);
    const [m,i]=await Promise.all([
      supabase.from('nexora_team_members').select('user_id,role,joined_at').eq('team_id',id),
      supabase.from('nexora_team_invites').select('id,email,role,expires_at,accepted_at,created_at').eq('team_id',id).order('created_at',{ascending:false})
    ]);
    if(!m.error)setTeamMembers(m.data||[]);if(!i.error)setTeamInvites(i.data||[]);
  };
  useEffect(()=>{if(page==='team'&&activeTeam)loadTeamDetails(activeTeam);},[page,activeTeam]);
  const deleteTask=async(task:Task)=>{
    if(!supabase||!window.confirm('Supprimer cette tâche ?'))return;
    const {error}=await supabase.from('nexora_tasks').delete().eq('id',task.id);
    if(error)setNotice(error.message);else setTasks(prev=>prev.filter(t=>t.id!==task.id));
  };
  const deleteNote=async(note:Note)=>{
    if(!supabase||!window.confirm('Supprimer cette note ?'))return;
    const {error}=await supabase.from('nexora_notes').delete().eq('id',note.id);
    if(error)setNotice(error.message);else setNotes(prev=>prev.filter(n=>n.id!==note.id));
  };
  const saveProject=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase||!projectName.trim())return;setBusy(true);
    const repo=repos.find(r=>r.full_name===projectRepo);
    const {data,error}=await supabase.from('nexora_projects').insert({
      owner_id:user.id,name:projectName.trim(),description:projectDescription.trim(),
      color:projectColors[projects.length%projectColors.length],github_repo_full_name:repo?.full_name||null,
      github_repo_url:repo?.html_url||null,github_default_branch:repo?.default_branch||null,team_id:projectTeam||null
    }).select().single();
    if(error)setNotice(error.message);else{setProjects(prev=>[data as Project,...prev]);setModal(null);setProjectName('');setProjectDescription('');setProjectRepo('');setProjectTeam('');setNotice('Projet créé.');}
    setBusy(false);
  };
  const saveTask=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase||!taskProject||!taskTitle.trim())return;setBusy(true);
    const {data,error}=await supabase.from('nexora_tasks').insert({project_id:taskProject,title:taskTitle.trim(),priority:taskPriority,due_date:taskDue||null}).select().single();
    if(error)setNotice(error.message);else{setTasks(prev=>[data as Task,...prev]);setModal(null);setTaskTitle('');setTaskDue('');setNotice('Tâche ajoutée.');}
    setBusy(false);
  };
  const changeTaskStatus=async(task:Task,status:Task['status'])=>{
    if(!supabase)return;const {error}=await supabase.from('nexora_tasks').update({status,updated_at:new Date().toISOString()}).eq('id',task.id);
    if(error)setNotice(error.message);else setTasks(prev=>prev.map(t=>t.id===task.id?{...t,status}:t));
  };
  const saveNote=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase||!noteTitle.trim())return;setBusy(true);
    const {data,error}=await supabase.from('nexora_notes').insert({owner_id:user.id,project_id:selectedProject||null,title:noteTitle.trim(),body:noteBody}).select().single();
    if(error)setNotice(error.message);else{setNotes(prev=>[data as Note,...prev]);setModal(null);setNoteTitle('');setNoteBody('');setNotice('Note enregistrée.');}
    setBusy(false);
  };
  const deleteProject=async(project:Project)=>{
    if(!supabase||!window.confirm('Supprimer ce projet et ses tâches associées ?'))return;
    const {error}=await supabase.from('nexora_projects').delete().eq('id',project.id);
    if(error)setNotice(error.message);else{setProjects(prev=>prev.filter(p=>p.id!==project.id));setTasks(prev=>prev.filter(t=>t.project_id!==project.id));}
  };
  const filteredProjects=useMemo(()=>projects.filter(p=>(p.name+' '+p.description).toLowerCase().includes(query.toLowerCase())),[projects,query]);
  const filteredTasks=useMemo(()=>tasks.filter(t=>(t.title+' '+(projects.find(p=>p.id===t.project_id)?.name||'')).toLowerCase().includes(query.toLowerCase())),[tasks,projects,query]);
  const completed=tasks.filter(t=>t.status==='done').length;
  const active=projects.filter(p=>p.status==='active').length;
  const openTasks=tasks.filter(t=>t.status!=='done').length;
  const upcoming=tasks.filter(t=>t.status!=='done'&&t.due_date).sort((a,b)=>(a.due_date||'').localeCompare(b.due_date||'')).slice(0,5);
  const go=(next:Page)=>{setPage(next);window.location.hash='/'+next;setMobileNav(false);setQuery('');setNotice('');};
  const submitSupportRequest=async(e:FormEvent)=>{e.preventDefault();if(!supabase||!user?.email)return;setBusy(true);const {error}=await supabase.from('nexora_support_requests').insert({user_id:user.id,email:user.email,subject:supportSubject,message:supportMessage});setBusy(false);if(error)setNotice('Impossible d’envoyer la demande : '+error.message);else{setNotice('Votre demande a été envoyée au support Nexora.');setSupportMessage('');go('overview');}};
  const updateSupportStatus=async(id:string,status:string)=>{if(!supabase)return;const {error}=await supabase.from('nexora_support_requests').update({status,updated_at:new Date().toISOString()}).eq('id',id);if(error)setNotice('Mise à jour impossible : '+error.message);else setSupportRequests(rows=>rows.map(r=>r.id===id?{...r,status}:r));};
  const sendSupportReply=async(r:any)=>{if(!supabase)return;const reply=(r.admin_reply||'').trim();if(reply.length<2){setNotice('Rédigez une réponse avant de l’envoyer.');return;}setBusy(true);const {error}=await supabase.rpc('nexora_admin_reply_support',{p_request_id:r.id,p_reply:reply});setBusy(false);if(error)setNotice('Envoi impossible : '+error.message);else{setSupportRequests(rows=>rows.map(x=>x.id===r.id?{...x,status:'answered',admin_reply:reply}:x));setNotice('Réponse envoyée et notification créée pour '+r.email+'.');}};
  const sendNotification=async(e:FormEvent)=>{e.preventDefault();if(!supabase)return;setBusy(true);const {data,error}=await supabase.rpc('nexora_admin_send_notification',{p_email:notificationEmail.trim()||null,p_title:notificationTitle,p_message:notificationMessage});setBusy(false);if(error)setNotice('Notification non envoyée : '+error.message);else{setNotice('Notification envoyée à '+data+' compte(s).');setNotificationMessage('');}};
  const markNotificationRead=async(id:string)=>{if(!supabase)return;const readAt=new Date().toISOString();const {error}=await supabase.from('nexora_notifications').update({read_at:readAt}).eq('id',id);if(!error)setNotifications(rows=>rows.map(n=>n.id===id?{...n,read_at:readAt}:n));else setNotice('Impossible de marquer la notification comme lue : '+error.message);};
  const togglePremium=async(account:any)=>{if(!supabase)return;const enabled=!account.is_premium;setBusy(true);const {error}=await supabase.rpc('nexora_admin_set_premium',{p_user_id:account.id,p_enabled:enabled});setBusy(false);if(error)setNotice('Modification Premium impossible : '+error.message);else{setAccounts(rows=>rows.map(a=>a.id===account.id?{...a,is_premium:enabled,premium_since:enabled?new Date().toISOString():null}:a));if(account.id===user?.id)setIsPremium(enabled);setNotice((enabled?'Premium activé pour ':'Premium retiré à ')+(account.email||account.id)+'. Une notification a été créée.');}};
  const pageIcon:Record<Page,ReactNode>={overview:<LayoutDashboard size={17}/>,projects:<FolderKanban size={17}/>,tasks:<ListTodo size={17}/>,calendar:<CalendarDays size={17}/>,notes:<BookOpen size={17}/>,github:<Github size={17}/>,devtools:<Code2 size={17}/>,team:<Users size={17}/>,settings:<Settings size={17}/>,admin:<ShieldCheck size={17}/>,support:<CircleHelp size={17}/>,notifications:<Bell size={17}/>,professional:<Sparkles size={17}/>};
  const pageNav:Page[]=['overview','projects','tasks','calendar','notes','github','devtools','team','professional','support','notifications',...(isAdmin?['admin' as Page]:[])];
  const headerSearch=page==='projects'||page==='tasks'||page==='notes'||page==='github';
  const projectFor=(id:string)=>projects.find(p=>p.id===id);
  const statusLabel=(s:string)=>s==='done'?'Terminée':s==='in_progress'?'En cours':s==='paused'?'En pause':s==='completed'?'Terminé':'À faire';

  return <div className="app-shell">
    {mobileNav&&<button className="mobile-scrim" onClick={()=>setMobileNav(false)} aria-label="Fermer le menu"/>}
    <aside className={'sidebar '+(mobileNav?'sidebar-open':'')}>
      <a className="brand sidebar-brand" href="#" onClick={e=>{e.preventDefault();go('overview')}}><span className="brand-symbol">n</span><span>Nexora</span><span className="brand-beta">WORKSPACE</span></a>
      <div className="workspace-switch">{profileAvatar?<img className="workspace-avatar workspace-avatar-image" src={profileAvatar} alt="Photo de profil"/>:<div className="workspace-avatar">{initials}</div>}<div className="workspace-meta"><b>{displayName}</b><small>{isAdmin?'Administrateur Nexora':isPremium?'Membre Premium':'Espace personnel'}</small></div>{isPremium&&<span aria-label="Membre Premium" title="Membre Premium" style={{display:"inline-flex",alignItems:"center",gap:3,padding:"4px 6px",borderRadius:6,border:"1px solid #d6a63b",background:"linear-gradient(135deg,#fff1b8 0%,#e7b94f 38%,#a96b12 100%)",color:"#382306",fontSize:8,fontWeight:900,letterSpacing:".7px",lineHeight:1,boxShadow:"0 2px 10px rgba(212,164,55,.24),inset 0 1px 0 rgba(255,255,255,.55)",whiteSpace:"nowrap"}}><Crown size={10} strokeWidth={2.8}/> PREMIUM</span>}<ChevronDown size={15}/></div>
      <div className="nav-caption">ESPACE DE TRAVAIL</div>
      <nav className="side-nav">{pageNav.map(key=><button key={key} className={'side-link '+(page===key?'active':'')} onClick={()=>go(key)}>{pageIcon[key]}<span>{pageTitles[key]}</span>{key==='tasks'&&openTasks>0&&<i className="nav-count">{openTasks}</i>}</button>)}</nav>
      <div className="nav-caption nav-caption-bottom">GESTION</div><button className={'side-link '+(page==='settings'?'active':'')} onClick={()=>go('settings')}><Settings size={17}/><span>Paramètres</span></button>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16}/></div><b>Passez à Premium</b><p>Plus de puissance pour vos projets et votre équipe.</p><button onClick={()=>go('settings')}>{isPremium?'Voir mes avantages':'Découvrir l’offre'} <ArrowUpRight size={13}/></button></div><div className="sidebar-user">{profileAvatar?<img className="user-avatar user-avatar-image" src={profileAvatar} alt="Photo de profil"/>:<div className="user-avatar">{initials}</div>}<div className="user-details"><b>{displayName}{isAdmin?' · Admin':''}</b><small>{user?.email||'Compte Nexora'}</small></div><button className="icon-quiet" onClick={()=>setProfileMenu(!profileMenu)} aria-label="Options du compte"><MoreHorizontal size={18}/></button>{profileMenu&&<div className="profile-popover"><button onClick={()=>{setProfileMenu(false);go('settings')}}><Settings size={14}/> Paramètres</button><button onClick={signOut}><LogOut size={14}/> Déconnexion</button></div>}</div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={()=>setMobileNav(true)} aria-label="Ouvrir le menu"><Menu size={19}/></button><div className="breadcrumbs"><span>Espace de travail</span><ChevronRight size={13}/><b>{pageTitles[page]}</b></div></div><div className="topbar-right">{headerSearch&&<label className="searchbox"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher…"/><kbd>⌘ K</kbd></label>}<button className="top-icon" onClick={()=>setNotice('Vous êtes à jour.')} aria-label="Notifications"><Bell size={17}/><i/></button><div className="top-avatar" title={isAdmin?'Administrateur Nexora':displayName}>{profileAvatar&&!isAdmin?<img src={profileAvatar} alt="Photo de profil"/>:isAdmin?<Crown size={14}/>:initials}</div></div></header>
      <div className="page-wrap">
        {notice&&<div className="toast"><CheckCircle2 size={15}/>{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
        {loading?<div className="page-loading"><div className="spinner"/>Chargement de votre espace…</div>:<>
          {page==='overview'&&<section>
            <div className="page-heading heading-between"><div><div className="eyebrow">MARDI · VOTRE ESPACE</div><h1>{greeting()}, {displayName} <span className="heading-spark">✦</span></h1><p>Voici ce qui se passe dans votre espace de travail.</p></div><button className="button-primary" onClick={()=>setModal('project')}><Plus size={16}/> Nouveau projet</button></div>
            <div className="metric-grid"><Metric icon={<FolderKanban/>} label="Projets actifs" value={active} detail={projects.length+' au total'} tone="purple"/><Metric icon={<ListTodo/>} label="Tâches ouvertes" value={openTasks} detail={completed+' terminées'} tone="blue"/><Metric icon={<CheckCircle2/>} label="Tâches terminées" value={completed} detail={tasks.length?Math.round(completed/tasks.length*100)+'% du total':'Aucune tâche'} tone="green"/><Metric icon={<Activity/>} label="Notes créées" value={notes.length} detail="Votre espace de connaissance" tone="orange"/></div>
            <div className="content-grid">
              <div className="section-panel"><div className="section-title"><div><h2>Projets récents</h2><p>Gardez vos priorités à portée de main.</p></div><button className="text-link" onClick={()=>go('projects')}>Tous les projets <ArrowUpRight size={14}/></button></div>
                {projects.length===0?<EmptyState icon={<FolderKanban/>} title="Votre premier projet commence ici" text="Créez un projet ou reliez un dépôt GitHub pour organiser votre travail." action="Créer un projet" onClick={()=>setModal('project')}/>:<div className="project-list">{projects.slice(0,4).map(p=><ProjectRow key={p.id} project={p} tasks={tasks.filter(t=>t.project_id===p.id)} onOpen={()=>{setSelectedProject(p.id);go('projects')}}/>)}</div>}
              </div>
              <div className="section-panel"><div className="section-title"><div><h2>À venir</h2><p>Vos prochaines échéances.</p></div><CalendarDays size={17}/></div>
                {upcoming.length===0?<EmptyState icon={<Clock3/>} title="Rien à signaler" text="Ajoutez une date limite à vos tâches pour suivre vos échéances." action="Ajouter une tâche" onClick={()=>{setTaskProject(projects[0]?.id||'');setModal('task')}}/>:<div className="upcoming-list">{upcoming.map(t=><div className="upcoming-item" key={t.id}><div className="due-date"><b>{new Date(t.due_date+'T12:00:00').getDate()}</b><small>{new Date(t.due_date+'T12:00:00').toLocaleDateString('fr-FR',{month:'short'}).toUpperCase()}</small></div><div className="upcoming-copy"><b>{t.title}</b><small>{projectFor(t.project_id)?.name||'Projet'}</small></div><span className={'priority-dot '+t.priority}/></div>)}</div>}
              </div>
            </div>
            <div className="section-panel bottom-panel"><div className="section-title"><div><h2>Vos dernières tâches</h2><p>Une vue rapide de ce qui avance.</p></div><button className="text-link" onClick={()=>go('tasks')}>Voir les tâches <ArrowUpRight size={14}/></button></div>{tasks.length===0?<EmptyState icon={<ListTodo/>} title="Aucune tâche pour le moment" text="Créez votre première tâche depuis un projet." action="Créer une tâche" onClick={()=>{setTaskProject(projects[0]?.id||'');setModal('task')}}/>:<TaskTable tasks={tasks.slice(0,5)} projects={projects} onStatus={changeTaskStatus} onDelete={deleteTask}/>}</div>
             <div className="integrated-chat-section"><div className="section-title"><div><h2>Échanges de la communauté</h2><p>Retrouvez les membres connectés et participez au chat global.</p></div><MessageCircle size={17}/></div><GlobalChat user={user}/></div>
          </section>}
          {page==='projects'&&<section><div className="page-heading heading-between"><div><div className="eyebrow">ORGANISATION</div><h1>Vos projets</h1><p>Structurez vos idées et suivez chaque initiative.</p></div><button className="button-primary" onClick={()=>setModal('project')}><Plus size={16}/> Nouveau projet</button></div>
            {filteredProjects.length===0?<EmptyState icon={<FolderKanban/>} title={query?'Aucun résultat':'Aucun projet pour le moment'} text={query?'Essayez une autre recherche.':'Créez un projet pour commencer à organiser votre travail.'} action={query?undefined:'Créer un projet'} onClick={()=>setModal('project')}/>:<div className="projects-grid">{filteredProjects.map(p=><ProjectCard key={p.id} project={p} tasks={tasks.filter(t=>t.project_id===p.id)} repo={repos.find(r=>r.full_name===p.github_repo_full_name)} onDelete={()=>deleteProject(p)} onAddTask={()=>{setTaskProject(p.id);setModal('task')}} onOpen={()=>setSelectedProject(p.id)}/>)}</div>}
             <div className="integrated-community-section"><div className="section-title"><div><h2>Publications de projets</h2><p>Partagez vos réalisations et découvrez celles des autres membres.</p></div><Sparkles size={17}/></div><CommunityPage user={user} isPremium={isPremium} onNotice={setNotice} view="feed"/></div>
          </section>}
          {page==='tasks'&&<section><div className="page-heading heading-between"><div><div className="eyebrow">SUIVI & EXÉCUTION</div><h1>Vos tâches</h1><p>Concentrez-vous sur la prochaine action importante.</p></div><button className="button-primary" onClick={()=>{setTaskProject(projects[0]?.id||'');setModal('task')}} disabled={!projects.length}><Plus size={16}/> Nouvelle tâche</button></div>
            <div className="task-toolbar"><div className="task-filters"><span><Filter size={14}/> {filteredTasks.length} tâches</span><span className="filter-pill">{tasks.filter(t=>t.status==='todo').length} à faire</span><span className="filter-pill">{tasks.filter(t=>t.status==='in_progress').length} en cours</span><span className="filter-pill">{completed} terminées</span></div></div>
            {projects.length===0?<EmptyState icon={<FolderKanban/>} title="Créez d’abord un projet" text="Les tâches sont rattachées à un projet pour garder le travail organisé." action="Créer un projet" onClick={()=>setModal('project')}/>:filteredTasks.length===0?<EmptyState icon={<ListTodo/>} title="Aucune tâche trouvée" text="Ajoutez une tâche pour transformer votre plan en actions." action="Créer une tâche" onClick={()=>setModal('task')}/>:<TaskTable tasks={filteredTasks} projects={projects} onStatus={changeTaskStatus} onDelete={deleteTask}/>}
          </section>}
          {page==='calendar'&&<section><div className="page-heading"><div><div className="eyebrow">PLANIFICATION</div><h1>Calendrier</h1><p>Visualisez les échéances de vos projets.</p></div></div><div className="section-panel calendar-panel"><div className="section-title"><div><h2>Échéances à venir</h2><p>Les tâches avec une date limite apparaissent ici.</p></div><CalendarDays size={18}/></div>{tasks.filter(t=>t.due_date).length===0?<EmptyState icon={<CalendarDays/>} title="Votre calendrier est libre" text="Ajoutez des dates limites à vos tâches pour les retrouver ici." action="Créer une tâche" onClick={()=>{setTaskProject(projects[0]?.id||'');setModal('task')}}/>:<div className="calendar-list">{[...tasks].filter(t=>t.due_date).sort((a,b)=>(a.due_date||'').localeCompare(b.due_date||'')).map(t=><div className="calendar-event" key={t.id}><div className="calendar-date"><b>{new Date(t.due_date+'T12:00:00').getDate()}</b><span>{new Date(t.due_date+'T12:00:00').toLocaleDateString('fr-FR',{month:'short'}).toUpperCase()}</span></div><div><b>{t.title}</b><small>{projectFor(t.project_id)?.name||'Projet'} · {statusLabel(t.status)}</small></div><span className={'priority-tag '+t.priority}>{t.priority==='high'?'Priorité haute':t.priority==='low'?'Priorité basse':'Priorité normale'}</span></div>)}</div>}</div></section>}
          {page==='notes'&&<section><div className="page-heading heading-between"><div><div className="eyebrow">CONNAISSANCES</div><h1>Notes & documents</h1><p>Gardez vos idées et informations importantes au même endroit.</p></div><button className="button-primary" onClick={()=>setModal('note')}><Plus size={16}/> Nouvelle note</button></div>{notes.length===0?<EmptyState icon={<FileText/>} title="Votre espace de notes est prêt" text="Créez des notes pour conserver vos idées, comptes rendus et décisions." action="Créer une note" onClick={()=>setModal('note')}/>:<div className="notes-grid">{notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(query.toLowerCase())).map(n=><article className="note-card" key={n.id}><div className="note-card-top"><span><FileText size={17}/></span><div><small>{formatDate(n.created_at.slice(0,10))}</small><button className="icon-quiet" onClick={()=>deleteNote(n)} aria-label="Supprimer la note"><Trash2 size={13}/></button></div></div><h3>{n.title}</h3><p>{n.body||'Aucun contenu ajouté.'}</p><small>{n.project_id?projectFor(n.project_id)?.name||'Projet':'Note personnelle'}</small></article>)}</div>}</section>}
          {page==='github'&&<section><div className="page-heading heading-between"><div><div className="eyebrow">INTÉGRATIONS</div><h1>Vos dépôts GitHub</h1><p>Parcourez vos dépôts et associez-les à vos projets Nexora.</p></div><button className="button-secondary" onClick={()=>githubToken?loadRepos(githubToken):connectGithub()} disabled={busy||repoLoading}>{githubToken?<><Activity size={15}/> Actualiser</>:<><Github size={16}/> Connecter GitHub</>}</button></div>
            <div className="integration-banner"><div className="integration-logo"><Github size={23}/></div><div><b>{githubToken?'GitHub est connecté à cette session':'Connectez votre compte GitHub'}</b><p>{githubToken?'Sélectionnez un dépôt pour l’associer à un projet Nexora.':'Autorisez Nexora à lire la liste de vos dépôts afin de vous permettre de les sélectionner.'}</p></div><span className={'connection-status '+(githubToken?'connected':'')}>{githubToken?'Connecté':'Non connecté'}</span></div>
            {repoError&&<div className="form-message error">{repoError}</div>}
            {!githubToken?<EmptyState icon={<Github/>} title="Reliez GitHub à votre espace" text="La connexion vous permettra de parcourir les dépôts auxquels votre compte a accès et de les associer à vos projets." action="Connecter GitHub" onClick={connectGithub}/>:repoLoading?<div className="page-loading"><div className="spinner"/>Chargement des dépôts GitHub…</div>:repos.length===0?<EmptyState icon={<FolderGit2/>} title="Aucun dépôt disponible" text="Aucun dépôt accessible n’a été renvoyé par GitHub." action="Actualiser" onClick={()=>loadRepos(githubToken)}/>:<><div className="repo-summary"><span><FolderGit2 size={16}/> {repos.length} dépôts accessibles</span><span>Lecture seule · aucune modification de code</span></div><div className="repo-grid">{repos.filter(r=>(r.full_name+' '+(r.description||'')).toLowerCase().includes(query.toLowerCase())).map(repo=><article className="repo-card" key={repo.id}><div className="repo-card-head"><div className="repo-icon"><FolderGit2 size={17}/></div><span className={repo.private?'private-tag':'public-tag'}>{repo.private?'Privé':'Public'}</span></div><h3>{repo.full_name}</h3><p>{repo.description||'Aucune description renseignée.'}</p><div className="repo-meta"><span>{repo.language||'Code'}</span><span>Mis à jour {formatDate(repo.updated_at.slice(0,10))}</span></div><div className="repo-actions"><a href={repo.html_url} target="_blank" rel="noreferrer">Ouvrir sur GitHub <ArrowUpRight size={13}/></a><button onClick={()=>{setProjectRepo(repo.full_name);setProjectName(repo.name);setProjectDescription(repo.description||'');setModal('project')}}><Plus size={13}/> Créer un projet</button></div></article>)}</div></>}
          </section>}
          {page==='team'&&<section><div className="page-heading"><div><div className="eyebrow">COLLABORATION</div><h1>Espaces d’équipe</h1><p>Créez un espace partagé et invitez des collaborateurs par lien sécurisé.</p></div></div>
            <div className="settings-layout">
              <div className="section-panel"><div className="section-title"><div><h2>Créer une équipe</h2><p>Un espace partagé pour vos projets.</p></div><Users size={17}/></div><form className="modal-form" onSubmit={createTeam}><label>Nom de l’équipe<input value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder="Ex. Studio Nexora" minLength={2} maxLength={80} required/></label><button className="button-primary" disabled={busy}><Plus size={14}/> Créer l’équipe</button></form></div>
              <div className="section-panel"><div className="section-title"><div><h2>Vos équipes</h2><p>{teams.length} espace(s) accessible(s).</p></div><Users size={17}/></div>{teams.length?teams.map(t=><button key={t.id} className={'side-link '+(activeTeam===t.id?'active':'')} onClick={()=>loadTeamDetails(t.id)}><Users size={15}/><span>{t.name}</span><small>{t.role}</small></button>):<div className="empty-state"><p>Vous ne faites partie d’aucune équipe pour le moment.</p></div>}</div>
              {activeTeam&&teams.find(t=>t.id===activeTeam)&&<div className="section-panel"><div className="section-title"><div><h2>{teams.find(t=>t.id===activeTeam)?.name}</h2><p>Gestion des membres et invitations.</p></div><ShieldCheck size={17}/></div>
                <form className="modal-form" onSubmit={createInvite}><label>Adresse e-mail à inviter<input type="email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="collegue@exemple.com" required/></label><label>Rôle<select value={inviteRole} onChange={e=>setInviteRole(e.target.value as 'member'|'admin')}><option value="member">Membre</option><option value="admin">Administrateur d’équipe</option></select></label><button className="button-primary" disabled={busy||!['owner','admin'].includes(teams.find(t=>t.id===activeTeam)?.role)}><UserPlus size={14}/> Générer une invitation</button>{inviteLink&&<div className="form-message success">Lien prêt à partager <button type="button" className="text-link" onClick={()=>navigator.clipboard.writeText(inviteLink)}><Copy size={13}/> Copier le lien</button><small>{inviteLink}</small></div>}</form>
                <div className="section-title" style={{marginTop:22}}><div><h2>Membres</h2><p>{teamMembers.length} membre(s)</p></div></div>{teamMembers.map(m=><div className="setting-row" key={m.user_id}><span className="mono">{m.user_id.slice(0,8)}…</span><b>{m.role}</b></div>)}
                <div className="section-title" style={{marginTop:18}}><div><h2>Invitations</h2><p>Les liens expirent après 7 jours.</p></div></div>{teamInvites.map(i=><div className="setting-row" key={i.id}><span>{i.email} · {i.role}</span><b>{i.accepted_at?'Acceptée':new Date(i.expires_at)<new Date()?'Expirée':'En attente'}</b></div>)}
              </div>}
            </div></section>}
          {page==='support'&&<section><div className="page-heading"><div><div className="eyebrow">ASSISTANCE NEXORA</div><h1>Contacter le support</h1><p>Votre demande sera enregistrée dans la console d’administration. Aucune adresse e-mail n’est nécessaire.</p></div></div><div className="section-panel" style={{maxWidth:680}}><form className="modal-form" onSubmit={submitSupportRequest}><label>Objet<input value={supportSubject} onChange={e=>setSupportSubject(e.target.value)} required maxLength={120}/></label><label>Votre message<textarea className="note-textarea" value={supportMessage} onChange={e=>setSupportMessage(e.target.value)} required minLength={10} maxLength={4000}/></label><div className="setting-row"><span>Compte de réponse</span><b>{user?.email}</b></div><button className="button-primary" disabled={busy}>{busy?'Envoi…':'Envoyer au support'} <ArrowUpRight size={14}/></button></form></div></section>}
          {page==='devtools'&&<DevToolsPage projects={projects} notes={notes}/>}
           {page==='professional'&&<ProfessionalHub user={user} projects={projects} tasks={tasks} notes={notes} isPremium={isPremium} isAdmin={isAdmin} onNotice={setNotice}/ >}
          {page==='admin'&&isAdmin&&<section><div className="page-heading"><div><div className="eyebrow">CONSOLE PRIVÉE</div><h1>Administration Nexora</h1><p>Vue globale de la plateforme. Accès réservé au compte administrateur vérifié.</p></div></div>{adminError&&<div className="form-message error">{adminError}</div>}{adminStats?<><div className="metric-grid"><Metric icon={<Users/>} label="Comptes inscrits" value={adminStats.users} detail="Tous les utilisateurs" tone="purple"/><Metric icon={<FolderKanban/>} label="Projets" value={adminStats.projects} detail="Dans Nexora" tone="blue"/><Metric icon={<ListTodo/>} label="Tâches" value={adminStats.tasks} detail="Toutes les tâches" tone="green"/><Metric icon={<Users/>} label="Équipes" value={adminStats.teams} detail="Espaces collaboratifs" tone="orange"/></div><div className="section-panel"><div className="section-title"><div><h2>Derniers comptes</h2><p>Comptes créés récemment.</p></div><ShieldCheck size={17}/></div><div className="table-wrap"><table className="task-table"><thead><tr><th>COMPTE</th><th>CRÉÉ LE</th><th>RÔLE</th></tr></thead><tbody>{(adminStats.recent_users||[]).map((u:any)=><tr key={u.id}><td>{u.email||u.id}</td><td>{new Date(u.created_at).toLocaleDateString('fr-FR')}</td><td><span className={'priority-tag '+(u.role==='admin'?'high':'low')}>{u.role}</span></td></tr>)}</tbody></table></div></div></>:<div className="page-loading"><div className="spinner"/>Chargement de la console…</div>}<div className="section-panel" style={{marginTop:18}}><div className="section-title"><div><h2>Gestion des accès Premium</h2><p>Sélectionnez un compte pour activer ou retirer Premium. Les changements sont notifiés automatiquement.</p></div><Sparkles size={17}/></div><label style={{display:'block',maxWidth:420,marginBottom:14}}>Rechercher un utilisateur<input value={accountQuery} onChange={e=>setAccountQuery(e.target.value)} placeholder="E-mail ou identifiant"/></label><div className="table-wrap"><table className="task-table"><thead><tr><th>UTILISATEUR</th><th>INSCRIPTION</th><th>OFFRE</th><th>ACTION</th></tr></thead><tbody>{accounts.filter(a=>(a.email||a.id).toLowerCase().includes(accountQuery.toLowerCase())).map(a=><tr key={a.id}><td><b>{a.email||a.id}</b><small className="mono" style={{display:'block'}}>{a.id.slice(0,8)}…</small></td><td>{new Date(a.created_at).toLocaleDateString('fr-FR')}</td><td><span className={'priority-tag '+(a.is_premium?'high':'low')}>{a.is_premium?'Premium':'Gratuit'}</span></td><td><button className={a.is_premium?'button-secondary compact':'button-primary'} disabled={busy} onClick={()=>togglePremium(a)}>{a.is_premium?'Retirer Premium':'Activer Premium'}</button></td></tr>)}</tbody></table></div>{accounts.length===0&&<div className="empty-state"><p>Aucun compte chargé. Actualisez la page ou vérifiez les droits administrateur.</p></div>}</div><div className="section-panel" style={{marginTop:18}}><div className="section-title"><div><h2>Demandes reçues</h2><p>Messages envoyés depuis l’espace Support.</p></div><CircleHelp size={17}/></div>{supportRequests.length===0?<div className="empty-state"><p>Aucune demande pour le moment.</p></div>:<div className="table-wrap"><table className="task-table"><thead><tr><th>DATE</th><th>COMPTE</th><th>OBJET ET MESSAGE</th><th>STATUT</th></tr></thead><tbody>{supportRequests.map(r=><tr key={r.id}><td>{new Date(r.created_at).toLocaleString('fr-FR')}</td><td>{r.email}</td><td><b>{r.subject}</b><br/><span style={{whiteSpace:'pre-wrap'}}>{r.message}</span><div style={{marginTop:10,minWidth:220}}><textarea className="note-textarea" aria-label={'Réponse pour '+r.email} placeholder="Écrire une réponse à cet utilisateur…" value={r.admin_reply||''} onChange={e=>setSupportRequests(rows=>rows.map(x=>x.id===r.id?{...x,admin_reply:e.target.value}:x))}/><button className="button-primary" style={{marginTop:8}} disabled={busy||!(r.admin_reply||'').trim()} onClick={()=>sendSupportReply(r)}>Envoyer la réponse <ArrowUpRight size={13}/></button></div></td><td><select className="status-select" value={r.status} onChange={e=>updateSupportStatus(r.id,e.target.value)}><option value="new">Nouveau</option><option value="in_progress">En cours</option><option value="answered">Répondu</option><option value="closed">Fermé</option></select></td></tr>)}</tbody></table></div>}</div><div className="section-panel" style={{marginTop:18}}><div className="section-title"><div><h2>Envoyer une notification</h2><p>Laissez l’adresse vide pour prévenir tous les comptes Nexora.</p></div><Bell size={17}/></div><form className="modal-form" onSubmit={sendNotification}><label>Destinataire (facultatif)<input type="email" value={notificationEmail} onChange={e=>setNotificationEmail(e.target.value)} placeholder="vide = tous les utilisateurs"/></label><label>Titre<input value={notificationTitle} onChange={e=>setNotificationTitle(e.target.value)} required maxLength={120}/></label><label>Message<textarea className="note-textarea" value={notificationMessage} onChange={e=>setNotificationMessage(e.target.value)} required minLength={2} maxLength={4000} placeholder="Votre message à afficher dans l’espace Notifications…"/></label><button className="button-primary" disabled={busy||!notificationMessage.trim()}>{busy?'Envoi…':'Envoyer la notification'} <ArrowUpRight size={14}/></button></form></div></section>}
          {page==='notifications'&&<section><div className="page-heading"><div><div className="eyebrow">CENTRE DE NOTIFICATIONS</div><h1>Notifications</h1><p>Les réponses du support et les informations Nexora apparaissent ici.</p></div></div>{notifications.length===0?<EmptyState icon={<Bell/>} title="Aucune notification" text="Vous serez informé ici lorsqu’un message vous sera envoyé."/>:<div className="section-panel">{notifications.map(n=><article key={n.id} className="setting-row" style={{alignItems:'flex-start',gap:16}}><div style={{flex:1}}><b>{n.title}</b><p style={{margin:'6px 0',whiteSpace:'pre-wrap'}}>{n.message}</p><small>{new Date(n.created_at).toLocaleString('fr-FR')}</small></div>{!n.read_at&&<button className="button-secondary compact" onClick={()=>markNotificationRead(n.id)}>Marquer comme lu</button>}{n.read_at&&<small>Lu</small>}</article>)}</div>}</section>}
          {page==='settings'&&<section><div className="page-heading"><div><div className="eyebrow">PRÉFÉRENCES</div><h1>Paramètres</h1><p>Gérez votre compte et vos connexions.</p></div></div><div className="settings-layout"><div className="section-panel settings-card"><div className="section-title"><div><h2>Profil</h2><p>Informations de votre compte Nexora.</p></div><Users size={17}/></div><CommunityPage user={user} isPremium={isPremium} onNotice={setNotice} view="profile"/><div className="setting-row"><span>Offre actuelle</span><b>{isPremium?'Nexora Premium ✦':'Nexora Gratuit'}</b></div>{isPremium&&<div className="form-message success">Votre accès Premium est actif : projets et tâches sans limite, notes avancées, équipes et statistiques avancées, support prioritaire.</div>}<div className="setting-row"><span>Adresse e-mail</span><b>{user?.email||'Non renseignée'}</b></div><div className="setting-row"><span>Identifiant</span><b className="mono">{user?.id?.slice(0,8)||'—'}…</b></div><div className="setting-row"><span>Compte créé</span><b>{user?.created_at?formatDate(user.created_at.slice(0,10)):'—'}</b></div></div><div className="section-panel settings-card"><div className="section-title"><div><h2>Connexions</h2><p>Services liés à votre compte.</p></div><ShieldCheck size={17}/></div><div className="connection-row"><Github size={20}/><div><b>GitHub</b><small>{githubToken?'Jeton disponible dans cette session':'Non connecté ou session expirée'}</small></div><button className="button-secondary compact" onClick={connectGithub}>{githubToken?'Relier à nouveau':'Connecter'}</button></div><div className="connection-row"><ShieldCheck size={20}/><div><b>Authentification e-mail</b><small>Gérée par Supabase Auth</small></div><span className="connection-status connected">Active</span></div></div><div className="section-panel settings-card danger-zone"><h2>Session</h2><p>Déconnectez-vous de cet espace sur cet appareil.</p><button className="button-danger" onClick={signOut}><LogOut size={15}/> Se déconnecter</button></div></div></section>}
        </>}
        <footer className="app-footer"><span>© 2026 Nexora</span><span>Un espace clair pour faire avancer vos projets.</span><a href="mailto:support@nexora.app">Centre d’aide <ArrowUpRight size={12}/></a></footer>
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><div className="modal-card"><div className="modal-head"><div><span className="eyebrow">{modal==='project'?'NOUVEAU PROJET':modal==='task'?'NOUVELLE TÂCHE':'NOUVELLE NOTE'}</span><h2>{modal==='project'?'Créer un projet':modal==='task'?'Ajouter une tâche':'Créer une note'}</h2></div><button className="icon-quiet" onClick={()=>setModal(null)}><X size={18}/></button></div>
      {modal==='project'&&<form onSubmit={saveProject} className="modal-form"><label>Nom du projet<input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Ex. Refonte du site web" required minLength={2}/></label><label>Description<textarea value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} placeholder="Quel est l’objectif de ce projet ?"/></label><label>Dépôt GitHub <select value={projectRepo} onChange={e=>setProjectRepo(e.target.value)}><option value="">Aucun dépôt associé</option>{repos.map(r=><option key={r.id} value={r.full_name}>{r.full_name}</option>)}</select></label><label>Espace de travail<select value={projectTeam} onChange={e=>setProjectTeam(e.target.value)}><option value="">Projet personnel</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="button-secondary" onClick={()=>setModal(null)}>Annuler</button><button className="button-primary" disabled={busy}>{busy?'Création…':'Créer le projet'}<ArrowUpRight size={14}/></button></div></form>}
      {modal==='task'&&<form onSubmit={saveTask} className="modal-form"><label>Nom de la tâche<input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="Ex. Préparer la première version" required minLength={2}/></label><label>Projet<select value={taskProject} onChange={e=>setTaskProject(e.target.value)} required><option value="">Choisir un projet</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="form-row"><label>Priorité<select value={taskPriority} onChange={e=>setTaskPriority(e.target.value as any)}><option value="low">Basse</option><option value="medium">Normale</option><option value="high">Haute</option></select></label><label>Échéance<input type="date" value={taskDue} onChange={e=>setTaskDue(e.target.value)}/></label></div><div className="modal-actions"><button type="button" className="button-secondary" onClick={()=>setModal(null)}>Annuler</button><button className="button-primary" disabled={busy||!projects.length}>{busy?'Ajout…':'Ajouter la tâche'}<ArrowUpRight size={14}/></button></div></form>}
      {modal==='note'&&<form onSubmit={saveNote} className="modal-form"><label>Titre<input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Titre de votre note" required minLength={2}/></label><label>Associer à un projet (facultatif)<select value={selectedProject} onChange={e=>setSelectedProject(e.target.value)}><option value="">Note personnelle</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Contenu<textarea className="note-textarea" value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="Écrivez vos idées, décisions et informations…"/></label><div className="modal-actions"><button type="button" className="button-secondary" onClick={()=>setModal(null)}>Annuler</button><button className="button-primary" disabled={busy}>{busy?'Enregistrement…':'Enregistrer la note'}<ArrowUpRight size={14}/></button></div></form>}
    </div></div>}
  </div>;
}

function userRole(session:any){return session?.user?.app_metadata?.role||'user';}
function Metric({icon,label,value,detail,tone}:{icon:ReactNode;label:string;value:string|number;detail:string;tone:string}) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><div className={'metric-icon '+tone}>{icon}</div></div><div className="metric-value">{value}</div><small>{detail}</small></article>;
}
function EmptyState({icon,title,text,action,onClick}:{icon:ReactNode;title:string;text:string;action?:string;onClick?:()=>void}) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{text}</p>{action&&<button className="button-secondary" onClick={onClick}><Plus size={14}/>{action}</button>}</div>;
}
function ProjectRow({project,tasks,onOpen}:{project:Project;tasks:Task[];onOpen:()=>void}) {
  const done=tasks.filter(t=>t.status==='done').length;
  const progress=tasks.length?Math.round(done/tasks.length*100):0;
  return <button className="project-row" onClick={onOpen}><div className={'project-symbol '+project.color}>{project.name.slice(0,1).toUpperCase()}</div><div className="project-row-main"><b>{project.name}</b><small>{project.github_repo_full_name||project.description||'Projet Nexora'}</small></div><div className="project-row-progress"><div className="progress-track"><i style={{width:progress+'%'}}/></div><small>{tasks.length?progress+'%':'Aucune tâche'}</small></div><ChevronRight size={16}/></button>;
}
function ProjectCard({project,tasks,onDelete,onAddTask,onOpen}:{project:Project;tasks:Task[];repo?:Repo;onDelete:()=>void;onAddTask:()=>void;onOpen:()=>void}) {
  const [menu,setMenu]=useState(false);const done=tasks.filter(t=>t.status==='done').length;const progress=tasks.length?Math.round(done/tasks.length*100):0;
  return <article className="project-card"><div className="project-card-head"><button className={'project-symbol '+project.color} onClick={onOpen}>{project.name.slice(0,1).toUpperCase()}</button><button className="icon-quiet" onClick={()=>setMenu(!menu)}><MoreHorizontal size={18}/></button>{menu&&<div className="project-menu"><button onClick={()=>{setMenu(false);onAddTask()}}><Plus size={13}/> Ajouter une tâche</button><button className="danger-text" onClick={()=>{setMenu(false);onDelete()}}><X size={13}/> Supprimer</button></div>}</div><button className="project-card-title" onClick={onOpen}>{project.name}</button><p>{project.description||'Aucune description pour le moment.'}</p>{project.github_repo_full_name&&<div className="linked-repo"><Github size={13}/>{project.github_repo_full_name}</div>}<div className="project-progress-label"><span>Progression</span><b>{progress}%</b></div><div className="progress-track"><i style={{width:progress+'%'}}/></div><div className="project-card-footer"><span><ListTodo size={13}/>{tasks.length} tâches</span><span>{done} terminées</span><button onClick={onAddTask}><Plus size={13}/> Tâche</button></div></article>;
}
function TaskTable({tasks,projects,onStatus,onDelete}:{tasks:Task[];projects:Project[];onStatus:(task:Task,status:Task['status'])=>void;onDelete?:(task:Task)=>void}) {
  return <div className="table-wrap"><table className="task-table"><thead><tr><th>TÂCHE</th><th>PROJET</th><th>PRIORITÉ</th><th>ÉCHÉANCE</th><th>STATUT</th><th></th></tr></thead><tbody>{tasks.map(t=><tr key={t.id}><td><div className="task-name"><span className={'task-check '+(t.status==='done'?'checked':'')} onClick={()=>onStatus(t,t.status==='done'?'todo':'done')} role="button" tabIndex={0} aria-label="Changer le statut">{t.status==='done'&&<Check size={12}/>}</span><b className={t.status==='done'?'task-completed':''}>{t.title}</b></div></td><td>{projects.find(p=>p.id===t.project_id)?.name||'—'}</td><td><span className={'priority-tag '+t.priority}>{t.priority==='high'?'Haute':t.priority==='low'?'Basse':'Normale'}</span></td><td>{formatDate(t.due_date)}</td><td><select className={'status-select '+t.status} value={t.status} onChange={e=>onStatus(t,e.target.value as Task['status'])}><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminée</option></select></td><td>{onDelete&&<button className="icon-quiet" onClick={()=>onDelete(t)} aria-label="Supprimer la tâche"><Trash2 size={13}/></button>}</td></tr>)}</tbody></table></div>;
}
export default function App(){return <AuthGate>{session=><AppShell session={session}/>}</AuthGate>;}
