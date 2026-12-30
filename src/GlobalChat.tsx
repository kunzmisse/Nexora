import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtSign, Flag, Heart, MessageCircle, Radio, Reply, Send, Sparkles, X } from 'lucide-react';
import { supabase } from './supabase';

type Profile={user_id:string;display_name:string;avatar_url:string|null;bio?:string};
type Message={id:string;author_id:string;body:string;created_at:string;reply_to_id:string|null};
type Reaction={id:string;message_id:string;user_id:string;reaction:string};

export default function GlobalChat({user}:{user:any}) {
  const fallback=user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'Utilisateur';
  const [profiles,setProfiles]=useState<Profile[]>([]);
  const [messages,setMessages]=useState<Message[]>([]);
  const [reactions,setReactions]=useState<Reaction[]>([]);
  const [online,setOnline]=useState<Profile[]>([]);
  const [draft,setDraft]=useState('');
  const [reply,setReply]=useState<Message|null>(null);
  const [loading,setLoading]=useState(true);
  const [sending,setSending]=useState(false);
  const [error,setError]=useState('');

  const profileFor=(id:string)=>profiles.find(p=>p.user_id===id);
  const nameFor=(id:string)=>profileFor(id)?.display_name||(id===user.id?fallback:'Membre Nexora');
  const avatarFor=(id:string)=>profileFor(id)?.avatar_url||null;

  const load=useCallback(async()=>{
    if(!supabase)return;
    const [p,m]=await Promise.all([
      supabase.from('nexora_profiles').select('user_id,display_name,avatar_url,bio').order('updated_at',{ascending:false}).limit(300),
      supabase.from('nexora_global_messages').select('id,author_id,body,created_at,reply_to_id').order('created_at',{ascending:false}).limit(100)
    ]);
    let people=(p.data||[]) as Profile[];
    if(!people.some(person=>person.user_id===user.id)){
      const own:Profile={user_id:user.id,display_name:fallback,avatar_url:null};
      const {data:created}=await supabase.from('nexora_profiles').upsert(own,{onConflict:'user_id'}).select('user_id,display_name,avatar_url,bio').single();
      if(created)people=[created as Profile,...people];
    }
    setProfiles(people);
    const rows=((m.data||[]) as Message[]).reverse();
    setMessages(rows);
    if(rows.length){const {data}=await supabase.from('nexora_global_message_reactions').select('*').in('message_id',rows.map(x=>x.id));setReactions((data||[]) as Reaction[]);}else setReactions([]);
    if(m.error)setError('Impossible de charger les messages : '+m.error.message);
    setLoading(false);
  },[user.id,fallback]);

  useEffect(()=>{void load();},[load]);
  useEffect(()=>{
    if(!supabase)return;
    const client=supabase;
    const db=client.channel('nexora-global-chat-db')
      .on('postgres_changes',{event:'*',schema:'public',table:'nexora_global_messages'},()=>{void load();})
      .on('postgres_changes',{event:'*',schema:'public',table:'nexora_global_message_reactions'},()=>{void load();})
      .on('postgres_changes',{event:'*',schema:'public',table:'nexora_profiles'},()=>{void load();})
      .subscribe();
    return()=>{client.removeChannel(db);};
  },[load]);

  const myProfile=useMemo(()=>profiles.find(p=>p.user_id===user.id),[profiles,user.id]);
  useEffect(()=>{
    if(!supabase)return;
    const client=supabase;
    const channel=client.channel('nexora-global-presence',{config:{presence:{key:user.id}}});
    const sync=()=>{
      const state=channel.presenceState() as Record<string,any[]>;
      const all=Object.values(state).flat();
      const unique=new Map<string,Profile>();
      all.forEach(p=>{if(p.user_id)unique.set(p.user_id,{user_id:p.user_id,display_name:p.display_name||'Membre Nexora',avatar_url:p.avatar_url||null});});
      setOnline([...unique.values()]);
    };
    channel.on('presence',{event:'sync'},sync).subscribe(async status=>{
      if(status==='SUBSCRIBED'){
        await channel.track({user_id:user.id,display_name:myProfile?.display_name||fallback,avatar_url:myProfile?.avatar_url||null,online_at:new Date().toISOString()});
        sync();
      }
    });
    return()=>{client.removeChannel(channel);};
  },[user.id,myProfile?.display_name,myProfile?.avatar_url,fallback]);

  const send=async(e:React.FormEvent)=>{
    e.preventDefault();if(!supabase||!draft.trim()||sending)return;
    const body=draft.trim();
    if(body.length>1500){setError('Un message ne peut pas dépasser 1 500 caractères.');return;}
    setSending(true);setError('');
    const {error:sendError}=await supabase.from('nexora_global_messages').insert({author_id:user.id,body,reply_to_id:reply?.id||null});
    setSending(false);
    if(sendError){setError('Message non envoyé : '+sendError.message);return;}
    setDraft('');setReply(null);await load();
  };

  const reportMessage=async(id:string)=>{if(!supabase)return;const reason=window.prompt('Indiquez le motif du signalement (3 caractères minimum) :');if(!reason||reason.trim().length<3)return;const {error}=await supabase.from('nexora_reports').insert({reporter_id:user.id,target_type:'global_message',target_id:id,reason:reason.trim()});if(error)setError('Signalement impossible : '+error.message);else setError('Signalement envoyé à la modération.');};

  const toggleLike=async(id:string)=>{
    if(!supabase)return;
    const mine=reactions.find(r=>r.message_id===id&&r.user_id===user.id&&r.reaction==='like');
    if(mine){const {error:e}=await supabase.from('nexora_global_message_reactions').delete().eq('id',mine.id);if(!e)setReactions(old=>old.filter(r=>r.id!==mine.id));}
    else{const {data,error:e}=await supabase.from('nexora_global_message_reactions').insert({message_id:id,user_id:user.id,reaction:'like'}).select().single();if(!e&&data)setReactions(old=>[...old,data as Reaction]);}
  };

  const query=draft.match(/(?:^|\\s)@([^\\s@]*)$/)?.[1];
  const suggestions=query!==undefined?profiles.filter(p=>p.user_id!==user.id&&p.display_name.toLowerCase().includes(query.toLowerCase())).slice(0,6):[];
  const addMention=(p:Profile)=>setDraft(d=>d.replace(/(?:^|\\s)@[^\\s@]*$/,' @'+p.display_name.replace(/\\s+/g,'')+' '));
  const tagName=(id:string)=>setDraft(d=>(d?d+' ':'')+'@'+nameFor(id).replace(/\\s+/g,'')+' ');

  const avatar=(id:string,size=36)=>{
    const src=avatarFor(id);const label=nameFor(id);
    return src?<img src={src} alt="" style={{width:size,height:size,borderRadius:Math.max(9,size*.32),objectFit:'cover',flex:'none'}}/>:
      <div style={{width:size,height:size,borderRadius:Math.max(9,size*.32),display:'grid',placeItems:'center',flex:'none',background:'linear-gradient(145deg,#294b79,#514079)',color:'#c6dcff',fontWeight:800,fontSize:size*.4}}>{label.slice(0,1).toUpperCase()}</div>;
  };

  return <section className="nexora-global-chat">
    <div className="nexora-chat-head">
      <div className="nexora-chat-title">
        <div className="nexora-chat-symbol"><MessageCircle size={21}/></div>
        <div><div className="nexora-chat-title-line"><h2>Chat global</h2><span className="nexora-live-pill"><i/> EN DIRECT</span></div><p>Échangez avec les membres de Nexora en temps réel.</p></div>
      </div>
      <div className="nexora-online-counter"><i/><b>{online.length}</b><span>EN LIGNE</span></div>
    </div>
    <div className="nexora-chat-layout">
      <div className="nexora-chat-main">
        <div className="nexora-message-list">
          {loading?<div className="nexora-chat-empty">Connexion au salon global…</div>:messages.length===0?<div className="nexora-chat-empty"><MessageCircle size={27}/><b>Le salon est prêt</b><span>Envoyez le premier message de la conversation.</span></div>:messages.map(m=>{
            const parent=messages.find(x=>x.id===m.reply_to_id);
            const mine=m.author_id===user.id;
            const ownLike=reactions.some(r=>r.message_id===m.id&&r.user_id===user.id&&r.reaction==='like');
            const count=reactions.filter(r=>r.message_id===m.id&&r.reaction==='like').length;
            return <article className={'nexora-message '+(mine?'mine':'')} key={m.id}>
              {avatar(m.author_id,36)}
              <div className="nexora-message-content">
                <div className="nexora-message-meta"><b>{mine?'Vous':nameFor(m.author_id)}</b><time>{new Date(m.created_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</time></div>
                {parent&&<div className="nexora-reply-quote"><Reply size={12}/><span>En réponse à <b>{nameFor(parent.author_id)}</b> · {parent.body.slice(0,100)}</span></div>}
                <p>{m.body.split(/(@[\\p{L}\\p{N}_.-]+)/gu).map((part,i)=>part.startsWith('@')?<span className="nexora-mention" key={i}>{part}</span>:part)}</p>
                <div className="nexora-message-actions">
                  <button className={ownLike?'liked':''} onClick={()=>toggleLike(m.id)}><Heart size={13} fill={ownLike?'currentColor':'none'}/>{count||'J’aime'}</button>
                  <button onClick={()=>setReply(m)}><Reply size={13}/>Répondre</button>
                  <button onClick={()=>tagName(m.author_id)}><AtSign size={13}/>Taguer</button>
                  {!mine&&<button onClick={()=>reportMessage(m.id)}><Flag size={13}/>Signaler</button>}
                </div>
              </div>
            </article>;
          })}
        </div>
        {reply&&<div className="nexora-replying"><Reply size={14}/><span>Réponse à <b>{nameFor(reply.author_id)}</b> : {reply.body.slice(0,90)}</span><button onClick={()=>setReply(null)} aria-label="Annuler la réponse"><X size={14}/></button></div>}
        {error&&<div className="nexora-chat-error">{error}</div>}
        <form className="nexora-chat-composer" onSubmit={send}>
          <input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={1500} placeholder={reply?'Écrire une réponse…':'Écrire un message… tapez @ pour mentionner un membre'}/>
          <button type="submit" disabled={!draft.trim()||sending} aria-label="Envoyer le message"><Send size={17}/></button>
        </form>
        {suggestions.length>0&&<div className="nexora-mention-suggestions">{suggestions.map(p=><button type="button" key={p.user_id} onClick={()=>addMention(p)}>{p.avatar_url?<img src={p.avatar_url} alt=""/>:<span>{p.display_name.slice(0,1).toUpperCase()}</span>}@{p.display_name}</button>)}</div>}
        <div className="nexora-chat-hint"><Sparkles size={13}/> Gardez un échange respectueux et mentionnez les membres concernés avec @.</div>
      </div>
      <aside className="nexora-chat-members">
        <div className="nexora-members-heading"><b>MEMBRES EN LIGNE</b><Radio size={15}/></div>
        {online.length===0?<p className="nexora-no-online">Connexion en cours…</p>:online.map(p=><div className="nexora-member" key={p.user_id}>{avatar(p.user_id,30)}<div><b>{p.user_id===user.id?'Vous':p.display_name}</b><small><i/> En ligne</small></div></div>)}
        <div className="nexora-chat-guideline"><Sparkles size={14}/><b>Esprit Nexora</b><p>Partagez vos idées, posez vos questions et faites avancer les projets ensemble.</p></div>
      </aside>
    </div>
  </section>;
}
