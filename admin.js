const cfg=window.PUDDINATORR_CONFIG||{};
const configured=cfg.SUPABASE_URL&&!cfg.SUPABASE_URL.includes("COLE_AQUI")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes("COLE_AQUI");
const $=id=>document.getElementById(id);let db=null;
if(configured&&window.supabase)db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
function msg(id,text){$(id).textContent=text}
function showLogged(loggedIn){$("loginPanel").classList.toggle("hidden",loggedIn);$("dashboard").classList.toggle("hidden",!loggedIn);$("listPanel").classList.toggle("hidden",!loggedIn)}
function clearForm(){$("linkForm").reset();$("linkId").value="";$("sort_order").value="1";$("is_active").checked=true;$("saveBtn").textContent="Salvar link";msg("formMsg","")}
// Tabela escolhida no seletor: public_links (Lives & Games) ou professional_links (Profissional)
function currentTable(){const sel=$("tableSel");return sel&&sel.value?sel.value:"public_links"}
function clearList(){clearForm();loadList()}
if($("tableSel"))$("tableSel").onchange=clearList;
async function loadList(){
 const {data,error}=await db.from(currentTable()).select("*").order("sort_order");
 if(error){$("linkList").textContent="Erro ao carregar: "+error.message;return}
 $("linkList").innerHTML="";
 if(!data.length){$("linkList").textContent="Nenhum link cadastrado.";return}
 data.forEach(item=>{
  const row=document.createElement("div");row.className="link-row";
  const info=document.createElement("div"),strong=document.createElement("strong"),small=document.createElement("small");
  strong.textContent=(item.is_active?"● ":"○ ")+item.title;small.textContent=item.url;info.append(strong,small);
  const edit=document.createElement("button");edit.textContent="Editar";edit.onclick=()=>editItem(item);
  const del=document.createElement("button");del.textContent="Excluir";del.onclick=()=>deleteItem(item);
  row.append(info,edit,del);$("linkList").append(row);
 });
}
function editItem(x){$("linkId").value=x.id;$("title").value=x.title;$("description").value=x.description||"";$("url").value=x.url;$("icon").value=x.icon||"";$("sort_order").value=x.sort_order||1;$("is_active").checked=!!x.is_active;$("saveBtn").textContent="Atualizar link";window.scrollTo({top:0,behavior:"smooth"})}
async function deleteItem(x){if(!confirm('Excluir "'+x.title+'"?'))return;const {error}=await db.from(currentTable()).delete().eq("id",x.id);if(error)alert(error.message);else loadList()}
$("loginBtn").onclick=async()=>{if(!db){msg("loginMsg","Configure a URL e a chave publicável no arquivo config.js primeiro.");return}const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){msg("loginMsg",error.message);return}showLogged(true);loadList()};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();showLogged(false)};
$("clearBtn").onclick=clearForm;
$("linkForm").onsubmit=async e=>{e.preventDefault();if(!db)return;const id=$("linkId").value;const item={title:$("title").value.trim(),description:$("description").value.trim(),url:$("url").value.trim(),icon:$("icon").value.trim()||"✦",sort_order:Number($("sort_order").value)||1,is_active:$("is_active").checked};
 const table=currentTable();
 const result=id?await db.from(table).update(item).eq("id",id):await db.from(table).insert(item);
 if(result.error){msg("formMsg","Não foi possível salvar: "+result.error.message);return}
 msg("formMsg","Link salvo com sucesso!");clearForm();loadList();
};
async function init(){if(!db){msg("loginMsg","Ainda falta configurar o Supabase em config.js. Veja o arquivo LEIA-ME.txt.");return}
 const {data:{session}}=await db.auth.getSession();showLogged(!!session);if(session)loadList();
 db.auth.onAuthStateChange((_event,session)=>{showLogged(!!session);if(session)loadList()});
}init();
