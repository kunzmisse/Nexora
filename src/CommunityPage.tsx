import { useCallback, useEffect, useState } from 'react';
import type { FormEvent, CSSProperties } from 'react';
import { supabase } from './supabase';
import { ImagePlus, MessageCircle, Heart, Users, Send, UserRound, Upload, Crown, FileText, Trash2, Video, Images, FolderOpen, Search } from 'lucide-react';

type Tab = 'feed'|'library'|'chat'|'profiles'|'profile';
type Profile = { user_id:string; display_name:string; avatar_url:string|null; bio:string };
type Post = { id:string; author_id:string; title:string; description:string; media_url:string|null; media_type:'image'|'video'|'file'|null; file_name:string|null; file_size:number|null; created_at:string };
type ChatMessage = { id:string; author_id:string; body:string; created_at:string };

export default function CommunityPage({user,isPremium,onNotice,view}:{user:any;isPremium:boolean;onNotice:(message:string)=>void;view?:'feed'|'profile'}) {
  const [tab,setTab]=useState<Tab>(view||'feed');
  useEffect(()=>{if(view)setTab(view);},[view]);
  const [profiles,setProfiles]=useState<Profile[]>([]);
  const [posts,setPosts]=useState<Post[]>([]);
  const [postFilter,setPostFilter]=useState<'all'|'image'|'video'|'file'>('all');
  const [postSearch,setPostSearch]=useState('');
  const [likes,setLikes]=useState<string[]>([]);
  const [likeCounts,setLikeCounts]=useState<Record<string,number>>({});
  const [comments,setComments]=useState<Record<string,any[]>>({});
  const [commentDrafts,setCommentDrafts]=useState<Record<string,string>>({});
  const [messages,setMessages]=useState<ChatMessage[]>([]);
  const [chatDraft,setChatDraft]=useState('');
  const [profile,setProfile]=useState<Profile>({user_id:user.id,display_name:user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'Utilisateur',avatar_url:null,bio:''});
  const [name,setName]=useState(profile.display_name);
  const [bio,setBio]=useState('');
  const [avatarFile,setAvatarFile]=useState<File|null>(null);
  const [avatarPreview,setAvatarPreview]=useState<string|null>(null);
  const [title,setTitle]=useState('');
  const [description,setDescription]=useState('');
  const [mediaFile,setMediaFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{if(!avatarFile){setAvatarPreview(null);return;}const url=URL.createObjectURL(avatarFile);setAvatarPreview(url);return()=>URL.revokeObjectURL(url);},[avatarFile]);

  const loadProfiles=useCallback(async()=>{
    if(!supabase)return;
    const {data}=await supabase.from('nexora_profiles').select('*').order('updated_at',{ascending:false}).limit(100);
    const rows=(data||[]) as Profile[];
    setProfiles(rows);
    const mine=rows.find(p=>p.user_id===user.id);
    if(mine){setProfile(mine);setName(mine.display_name);setBio(mine.bio||'');}else{const fallback=user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'Utilisateur';const row={user_id:user.id,display_name:fallback,avatar_url:null,bio:''};await supabase.from('nexora_profiles').upsert(row,{onConflict:'user_id'});setProfile(row);setName(fallback);setProfiles(current=>[row,...current]);}
  },[user.id]);
  const loadFeed=useCallback(async()=>{
    if(!supabase)return;
    const {data}=await supabase.from('nexora_posts').select('*').order('created_at',{ascending:false}).limit(50);
    const rows=(data||[]) as Post[];
    setPosts(rows);
    if(rows.length){
      const ids=rows.map(p=>p.id);
      const [l,c]=await Promise.all([
        supabase.from('nexora_post_likes').select('post_id,user_id').in('post_id',ids),
        supabase.from('nexora_post_comments').select('*').in('post_id',ids).order('created_at',{ascending:true})
      ]);
      const allLikes=l.data||[];
      setLikes(allLikes.filter((x:any)=>x.user_id===user.id).map((x:any)=>x.post_id));
      const counts:Record<string,number>={};allLikes.forEach((x:any)=>counts[x.post_id]=(counts[x.post_id]||0)+1);setLikeCounts(counts);
      const grouped:Record<string,any[]>={};(c.data||[]).forEach((x:any)=>(grouped[x.post_id]??=[]).push(x));setComments(grouped);
    } else {setLikes([]);setLikeCounts({});setComments({});}
  },[user.id]);
  const loadChat=useCallback(async()=>{
    if(!supabase)return;
    const {data}=await supabase.from('nexora_global_messages').select('*').order('created_at',{ascending:false}).limit(100);
    setMessages(((data||[]) as ChatMessage[]).reverse());
  },[]);
  useEffect(()=>{let active=true;(async()=>{setLoading(true);await Promise.all([loadProfiles(),loadFeed(),loadChat()]);if(active)setLoading(false);})();return()=>{active=false;};},[loadProfiles,loadFeed,loadChat]);
  useEffect(()=>{
    if(!supabase)return;
    const client=supabase;
    const channel=client.channel('nexora-community-live').on('postgres_changes',{event:'*',schema:'public',table:'nexora_global_messages'},()=>loadChat()).on('postgres_changes',{event:'*',schema:'public',table:'nexora_posts'},()=>loadFeed()).on('postgres_changes',{event:'*',schema:'public',table:'nexora_profiles'},()=>loadProfiles()).subscribe();
    return()=>{client.removeChannel(channel);};
  },[loadChat,loadFeed,loadProfiles]);

  const profileFor=(id:string)=>profiles.find(p=>p.user_id===id);
  const saveProfile=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase)return;
    if(avatarFile&&avatarFile.size>5*1024*1024){onNotice('La photo de profil doit faire 5 Mo maximum.');return;}
    if(name.trim().length<2){onNotice('Le nom doit contenir au moins 2 caractères.');return;}
    setBusy(true);let avatarUrl=profile.avatar_url;
    if(avatarFile){
      const ext=avatarFile.name.split('.').pop()?.toLowerCase()||'jpg';
      const path=user.id+'/avatar-'+Date.now()+'.'+ext;
      const {error:uploadError}=await supabase.storage.from('nexora-community').upload(path,avatarFile,{upsert:true,contentType:avatarFile.type});
      if(uploadError){setBusy(false);onNotice('Photo non envoyée : '+uploadError.message);return;}
      avatarUrl=supabase.storage.from('nexora-community').getPublicUrl(path).data.publicUrl;
    }
    const row={user_id:user.id,display_name:name.trim(),avatar_url:avatarUrl,bio:bio.trim(),updated_at:new Date().toISOString()};
    const {error}=await supabase.from('nexora_profiles').upsert(row,{onConflict:'user_id'});
    setBusy(false);if(error){onNotice('Profil non enregistré : '+error.message);return;}
    setProfile(row);await supabase.auth.updateUser({data:{full_name:name.trim(),display_name:name.trim(),avatar_url:avatarUrl}});setAvatarFile(null);await loadProfiles();onNotice('Profil mis à jour sur votre espace Nexora.');
  };
  const publish=async(e:React.FormEvent)=>{
    e.preventDefault();if(!supabase)return;
    if(!title.trim()&&!description.trim()&&!mediaFile){onNotice('Ajoutez un titre, une description ou un fichier.');return;}
    const limit=isPremium?100:20;
    if(mediaFile&&mediaFile.size>limit*1024*1024){onNotice('Limite de fichier pour votre offre : '+limit+' Mo.');return;}
    setBusy(true);let mediaUrl:string|null=null;let mediaType:Post['media_type']=null;
    if(mediaFile){
      const type=mediaFile.type.startsWith('image/')?'image':mediaFile.type.startsWith('video/')?'video':'file';
      const ext=mediaFile.name.split('.').pop()?.toLowerCase()||'bin';
      const path=user.id+'/post-'+Date.now()+'.'+ext;
      const {error:uploadError}=await supabase.storage.from('nexora-community').upload(path,mediaFile,{upsert:false,contentType:mediaFile.type});
      if(uploadError){setBusy(false);onNotice('Fichier non envoyé : '+uploadError.message);return;}
      mediaUrl=supabase.storage.from('nexora-community').getPublicUrl(path).data.publicUrl;mediaType=type;
    }
    const {error}=await supabase.from('nexora_posts').insert({author_id:user.id,title:title.trim(),description:description.trim(),media_url:mediaUrl,media_type:mediaType,file_name:mediaFile?.name||null,file_size:mediaFile?.size||null});
    setBusy(false);if(error){onNotice('Publication impossible : '+error.message);return;}
    setTitle('');setDescription('');setMediaFile(null);await loadFeed();onNotice('Projet publié dans la communauté.');
  };
  const deletePost=async(post:Post)=>{
    if(!supabase||post.author_id!==user.id)return;
    if(!window.confirm('Supprimer définitivement cette publication ?'))return;
    setBusy(true);
    const {error}=await supabase.from('nexora_posts').delete().eq('id',post.id).eq('author_id',user.id);
    if(error){setBusy(false);onNotice('Suppression impossible : '+error.message);return;}
    if(post.media_url){try{const url=new URL(post.media_url);const marker='/storage/v1/object/public/nexora-community/';const index=url.pathname.indexOf(marker);if(index>=0){const objectPath=decodeURIComponent(url.pathname.slice(index+marker.length));if(objectPath.startsWith(user.id+'/'))await supabase.storage.from('nexora-community').remove([objectPath]);}}catch{}}
    setBusy(false);await loadFeed();onNotice('Publication supprimée.');
  };
  const toggleLike=async(post:Post)=>{
    if(!supabase)return;
    if(likes.includes(post.id)){
      const {error}=await supabase.from('nexora_post_likes').delete().eq('post_id',post.id).eq('user_id',user.id);
      if(!error){setLikes(x=>x.filter(id=>id!==post.id));setLikeCounts(x=>({...x,[post.id]:Math.max(0,(x[post.id]||1)-1)}));}
    }else{
      const {error}=await supabase.from('nexora_post_likes').insert({post_id:post.id,user_id:user.id});
      if(!error){setLikes(x=>[...x,post.id]);setLikeCounts(x=>({...x,[post.id]:(x[post.id]||0)+1}));}
    }
  };
  const addComment=async(postId:string)=>{
    if(!supabase)return;const body=(commentDrafts[postId]||'').trim();if(!body)return;
    const {data,error}=await supabase.from('nexora_post_comments').insert({post_id:postId,author_id:user.id,body}).select().single();
    if(error){onNotice('Commentaire non envoyé : '+error.message);return;}
    setComments(x=>({...x,[postId]:[...(x[postId]||[]),data]}));setCommentDrafts(x=>({...x,[postId]:''}));
  };
  const sendChat=async(e:React.FormEvent)=>{
    e.preventDefault();if(!supabase||!chatDraft.trim())return;
    const body=chatDraft.trim();if(body.length>1500){onNotice('Message limité à 1 500 caractères.');return;}
    setChatDraft('');const {error}=await supabase.from('nexora_global_messages').insert({author_id:user.id,body});
    if(error){setChatDraft(body);onNotice('Message non envoyé : '+error.message);}else await loadChat();
  };
  const panel:CSSProperties={background:'#141321',border:'1px solid #29263d',borderRadius:18,padding:20};
  const action:React.CSSProperties={background:'#7663df',color:'#dceaff',border:0,borderRadius:10,padding:'10px 14px',fontWeight:700,cursor:'pointer'};
  const muted:React.CSSProperties={color:'#a7a3ba'};
  const avatar=(p?:Profile)=>p?.avatar_url?<img src={p.avatar_url} alt="" style={{width:42,height:42,borderRadius:14,objectFit:'cover'}}/>:<div style={{width:42,height:42,borderRadius:14,display:'grid',placeItems:'center',background:'#302a4b',color:'#d9d2ff',fontWeight:800}}>{(p?.display_name||'N').slice(0,1).toUpperCase()}</div>;
  const authorName=(id:string)=>profileFor(id)?.display_name||'Membre Nexora';
  const tabs:[Tab,string,any][]=[['feed','Publier un projet',ImagePlus],['library','Toutes les publications',FolderOpen],['chat','Chat global',MessageCircle],['profiles','Profils',Users],['profile','Mon profil',UserRound]];
  return <section>
    {!view&&<div className="page-heading"><div><div className="eyebrow">NEXORA COMMUNITY</div><h1>La communauté Nexora</h1><p>Partagez vos projets, découvrez les profils et échangez avec les membres.</p></div></div>}
    {!view&&<div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:20}}>{tabs.map(([key,label,Icon])=><button key={key} onClick={()=>setTab(key)} style={{...action,background:tab===key?'#7663df':'#201e31',display:'inline-flex',alignItems:'center',gap:8}}><Icon size={16}/>{label}</button>)}</div>}
    {loading?<div className="page-loading">Chargement de la communauté…</div>:<>
    {tab==='feed'&&<div className="nexora-publish-layout">
      <form onSubmit={publish} className="nexora-publish-card">
        <div className="nexora-publish-heading"><div className="nexora-publish-icon"><ImagePlus size={20}/></div><div><span className="nexora-publish-kicker">ESPACE CRÉATIF</span><h2>Présentez votre projet</h2><p>Partagez une réalisation, une idée ou un document avec la communauté.</p></div></div>
        <div className="nexora-publish-fields"><label>Titre du projet<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={120} placeholder="Ex. Application de gestion…"/></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={5000} rows={6} placeholder="Présentez le contexte, les objectifs et les points forts de votre projet…"/></label>
        <label className="nexora-upload-zone"><Upload size={23}/><b>{mediaFile?mediaFile.name:'Ajouter une photo, une vidéo ou un fichier'}</b><span>{mediaFile?((mediaFile.size/1024/1024).toFixed(1)+' Mo · Cliquez pour modifier'):'JPG, PNG, GIF, MP4, WebM, PDF, TXT ou ZIP'}</span><input type="file" accept="image/*,video/mp4,video/webm,.pdf,.txt,.zip" onChange={e=>setMediaFile(e.target.files?.[0]||null)}/></label>
        <div className="nexora-publish-limit">{isPremium?'Premium · 100 Mo maximum':'Gratuit · 20 Mo maximum'} par fichier.</div></div>
        <div className="nexora-publish-footer"><span>Votre publication sera visible dans la bibliothèque communautaire.</span><button className="nexora-publish-submit" disabled={busy}><Send size={15}/>{busy?'Publication…':'Publier le projet'}</button></div>
      </form>
      <aside className="nexora-publish-aside"><div className="nexora-publish-aside-icon"><FolderOpen size={20}/></div><h3>Votre espace de partage</h3><p>Retrouvez ensuite tous les projets, images, vidéos et documents dans une bibliothèque dédiée.</p><div className="nexora-publish-stat"><b>{posts.length}</b><span>publications disponibles</span></div><button type="button" onClick={()=>setTab('library')}>Explorer les publications <span>→</span></button></aside>
    </div>}
    {tab==='library'&&<div className="nexora-library">
      <div className="nexora-library-head"><div><span className="nexora-publish-kicker">BIBLIOTHÈQUE COMMUNAUTAIRE</span><h2>Toutes les publications</h2><p>Explorez les projets, photos, vidéos et fichiers partagés sur Nexora.</p></div><div className="nexora-library-total"><b>{posts.length}</b><span>éléments</span></div></div>
      <div className="nexora-library-toolbar"><div className="nexora-library-filters">{([{key:'all',label:'Tout',icon:FolderOpen},{key:'image',label:'Photos',icon:Images},{key:'video',label:'Vidéos',icon:Video},{key:'file',label:'Fichiers',icon:FileText}] as const).map(item=><button type="button" key={item.key} className={postFilter===item.key?'active':''} onClick={()=>setPostFilter(item.key)}><item.icon size={15}/>{item.label}</button>)}</div><label className="nexora-library-search"><Search size={15}/><input value={postSearch} onChange={e=>setPostSearch(e.target.value)} placeholder="Rechercher une publication…"/></label></div>
      {posts.filter(p=>(postFilter==='all'||p.media_type===postFilter)&&(!postSearch.trim()||[p.title,p.description,p.file_name].filter(Boolean).join(' ').toLowerCase().includes(postSearch.toLowerCase()))).length===0?<div className="nexora-library-empty"><FolderOpen size={30}/><b>Aucune publication trouvée</b><span>Essayez un autre filtre ou publiez le premier projet.</span></div>:<div className="nexora-library-grid">{posts.filter(p=>(postFilter==='all'||p.media_type===postFilter)&&(!postSearch.trim()||[p.title,p.description,p.file_name].filter(Boolean).join(' ').toLowerCase().includes(postSearch.toLowerCase()))).map(post=><article className="nexora-publication-card" key={post.id}>
        <div className="nexora-publication-media">{post.media_url&&post.media_type==='image'?<img src={post.media_url} alt={post.file_name||post.title||'Photo publiée'}/>:post.media_url&&post.media_type==='video'?<video controls preload="metadata" src={post.media_url}/>:<div className="nexora-publication-file"><FileText size={30}/><b>{post.file_name||'Document partagé'}</b><a href={post.media_url||'#'} target="_blank" rel="noreferrer">Ouvrir le fichier</a></div>}{!post.media_url&&<div className="nexora-publication-no-media"><FolderOpen size={25}/><span>Publication de projet</span></div>}</div>
        <div className="nexora-publication-body"><div className="nexora-publication-author">{avatar(profileFor(post.author_id))}<div><b>{authorName(post.author_id)}</b><span>{new Date(post.created_at).toLocaleString('fr-FR')}</span></div>{post.author_id===user.id&&<button type="button" className="nexora-delete-publication" disabled={busy} onClick={()=>deletePost(post)} title="Supprimer ma publication" aria-label="Supprimer ma publication"><Trash2 size={16}/></button>}</div>
        {post.title&&<h3>{post.title}</h3>}{post.description&&<p className="nexora-publication-description">{post.description}</p>}
        <div className="nexora-publication-actions"><button type="button" onClick={()=>toggleLike(post)} className={likes.includes(post.id)?'liked':''}><Heart size={16} fill={likes.includes(post.id)?'currentColor':'none'}/>{likeCounts[post.id]||0} J’aime</button><span><MessageCircle size={15}/>{(comments[post.id]||[]).length} commentaires</span></div>
        <div className="nexora-publication-comments">{(comments[post.id]||[]).map((comment:any)=><div key={comment.id}><b>{authorName(comment.author_id)}</b><span>{comment.body}</span></div>)}<form onSubmit={e=>{e.preventDefault();addComment(post.id);}}><input value={commentDrafts[post.id]||''} onChange={e=>setCommentDrafts(x=>({...x,[post.id]:e.target.value}))} placeholder="Ajouter un commentaire…" maxLength={1500}/><button type="submit">Envoyer</button></form></div>
        </div></article>)}</div>}
    </div>}
    {tab==='chat'&&<div style={{...panel,maxWidth:900,margin:'0 auto'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10}}><div><h2 style={{margin:'0 0 5px'}}>Salon général</h2><p style={{...muted,margin:0}}>Échangez avec les membres de Nexora en temps réel.</p></div><span style={{fontSize:11,color:'#8ce0b5'}}>● EN DIRECT</span></div>
      <div style={{height:430,overflowY:'auto',display:'flex',flexDirection:'column',gap:10,padding:'18px 0'}}>{messages.map(m=><div key={m.id} style={{alignSelf:m.author_id===user.id?'flex-end':'flex-start',maxWidth:'82%',background:m.author_id===user.id?'#38305d':'#201e31',border:'1px solid #37314d',borderRadius:14,padding:'10px 13px'}}><b style={{fontSize:12}}>{m.author_id===user.id?'Vous':authorName(m.author_id)}</b><div style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginTop:4}}>{m.body}</div><div style={{fontSize:10,...muted,marginTop:5}}>{new Date(m.created_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</div></div>)}</div>
      <form onSubmit={sendChat} style={{display:'flex',gap:8}}><input value={chatDraft} onChange={e=>setChatDraft(e.target.value)} maxLength={1500} placeholder="Écrire un message au salon général…"/><button style={action}><Send size={16}/></button></form>
    </div>}
    {tab==='profiles'&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:14}}>{profiles.map(p=><article key={p.user_id} style={panel}><div style={{display:'flex',alignItems:'center',gap:12}}>{avatar(p)}<div><b>{p.display_name||'Membre Nexora'} {p.user_id===user.id&&isPremium&&<span style={{color:'#d8ad4c',fontSize:10}}>✦ PREMIUM</span>}</b>{p.user_id===user.id&&<div style={{fontSize:11,color:'#d6b45e'}}>Votre profil</div>}</div></div><p style={{...muted,whiteSpace:'pre-wrap'}}>{p.bio||'Aucune présentation renseignée.'}</p></article>)}</div>}
    {tab==='profile'&&<form onSubmit={saveProfile} className="nexora-profile-editor">
      <div className="nexora-profile-editor-head"><div><span className="nexora-profile-kicker">IDENTITÉ DU COMPTE</span><h2>Votre profil public</h2><p>Personnalisez votre identité. Vos changements seront visibles dans tout Nexora : publications, chat et espace de travail.</p></div><div className="nexora-profile-head-icon"><UserRound size={20}/></div></div>
      <div className="nexora-profile-preview">
        <div className="nexora-profile-avatar-wrap">{avatarPreview?<img src={avatarPreview} alt="Aperçu de la photo de profil"/>:avatar(profile)}</div>
        <div className="nexora-profile-preview-copy"><b>{name.trim()||profile.display_name}</b><span>{user.email}</span><small>{avatarFile?'Nouvelle photo sélectionnée':profile.avatar_url?'Photo de profil actuelle':'Aucune photo personnalisée'}</small></div>
        <label className="nexora-avatar-upload"><Upload size={15}/><span>Changer la photo<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>setAvatarFile(e.target.files?.[0]||null)}/></span></label>
      </div>
      <div className="nexora-profile-fields">
        <label><span>Nom affiché</span><input value={name} onChange={e=>setName(e.target.value)} maxLength={60} minLength={2} required placeholder="Votre nom public"/><small>Ce nom apparaîtra à côté de vos messages et publications.</small></label>
        <label><span>Présentation</span><textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={240} rows={4} placeholder="Présentez-vous en quelques mots…"/><small>{bio.length}/240 caractères</small></label>
      </div>
      <div className="nexora-profile-footer"><span>Formats photo : JPG, PNG, WebP ou GIF · 5 Mo maximum</span><button className="nexora-profile-save" disabled={busy}>{busy?'Enregistrement…':'Enregistrer les modifications'}</button></div>
    </form>}
    </>}
  </section>;
}
