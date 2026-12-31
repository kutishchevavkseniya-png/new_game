// Standalone companion to swift-worker. No client-supplied identity or wallet data.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, content-type, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const reply = (body: unknown, status = 200) => Response.json(body, { headers: cors, status });
const fail = (error: string, status: number) => reply({success: false, error}, status);
const bytes = new TextEncoder();
const username = /^[a-z0-9_]{4,32}$/i;

async function telegram(raw: string, token: string) {
  const fields = new URLSearchParams(raw);
  const hash = fields.get('hash') || '';
  if (!/^[0-9a-f]{64}$/i.test(hash) || new Set(fields.keys()).size !== fields.size) return;
  fields.delete('hash');
  fields.sort();
  const data = Array.from(fields, ([k,v]) => k + '=' + v).join('\n');
  const algorithm = {name:'HMAC', hash:'SHA-256'};
  const salt = await crypto.subtle.importKey('raw', bytes.encode('WebAppData'), algorithm, false, ['sign']);
  const secret = await crypto.subtle.sign('HMAC', salt, bytes.encode(token));
  const key = await crypto.subtle.importKey('raw', secret, algorithm, false, ['verify']);
  const signature = Uint8Array.from(hash.match(/../g)!, pair => parseInt(pair,16));
  if (!await crypto.subtle.verify('HMAC', key, signature, bytes.encode(data))) return;
  const signed = Number(fields.get('auth_date'));
  const age = Date.now()/1000 - signed;
  if (!Number.isSafeInteger(signed) || age < -60 || age > 86400) return;
  const user = JSON.parse(fields.get('user') || 'null');
  if (!Number.isSafeInteger(user?.id) || user.id <= 0) return;
  return {p_id:user.id, p_signed:signed,
    p_username:typeof user.username === 'string' && username.test(user.username) ? user.username.toLowerCase() : null};
}

const limits = new Map(Object.entries({
  harbor:[-1,4], 'silence-diary-v1':[-1,6], summer:[-1,2],
  'read-harbor':[0,5], 'read-silence':[0,7], 'read-summer':[0,3],
  'diary-choice-1':[-1,1], 'diary-choice-4':[-1,1],
}));
const stories = ['harbor','silence','summer'];
const favorites = [...stories,'Тео','Фантом','Адам','Левин','Кайден'];
const signs = ['','Овен','Телец','Близнецы','Рак','Лев','Дева','Весы','Скорпион','Стрелец','Козерог','Водолей','Рыбы'];
function validField(k: string, v: unknown) {
  if (k === 'avatar') return v === 'tg' || (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 7);
  if (k === 'favorites') return Array.isArray(v) && v.length <= favorites.length &&
    new Set(v).size === v.length && v.every(item => favorites.includes(item));
  if (typeof v !== 'string' || v.includes('\0')) return false;
  if (k === 'sign') return signs.includes(v);
  if (k === 'lastRead') return stories.includes(v);
  if (k === 'birthday') {
    if (!v) return true;
    const [day,month] = v.split('.').map(Number);
    return /^\d\d\.\d\d$/.test(v) && day > 0 && month >= 1 && month <= 12 &&
      day <= new Date(Date.UTC(2000,month,0)).getUTCDate();
  }
  if (k === 'name' || k === 'pronouns' || k === 'bio') return v.length <= {name:32,pronouns:16,bio:120}[k];
  const range = limits.get(k);
  return range && /^-?\d$/.test(v) && Number(v) >= range[0] && Number(v) <= range[1];
}

async function bodyOf(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return;
  const buffer = new Uint8Array(24576);
  let size = 0;
  while (true) {
    const {done,value} = await reader.read();
    if (done) return JSON.parse(new TextDecoder().decode(buffer.subarray(0,size)));
    if (size + value.length > buffer.length) { await reader.cancel(); return; }
    buffer.set(value,size);
    size += value.length;
  }
}

function projectKey(keyring: string, legacy: string): string | undefined {
  const keys = JSON.parse(Deno.env.get(keyring) || '{}');
  return keys?.default || Deno.env.get(legacy);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null,{headers:cors,status:204});
  if (req.method !== 'POST') return fail('Нужен POST',405);
  const body = await bodyOf(req).catch(() => null);
  if (!body || typeof body.initData !== 'string' || !['load','save','invite'].includes(body.action))
    return fail('Некорректный запрос',400);
  const url = Deno.env.get('SUPABASE_URL');
  const service = projectKey('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY');
  const anon = projectKey('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY');
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
  if (!token || !url || !service || !anon) return fail('Сервис ещё не настроен',503);
  const identity = await telegram(body.initData,token).catch(() => null);
  if (!identity) return fail('Открой игру заново через Telegram',401);

  async function post(path: string, key: string, payload: unknown) {
    const response = await fetch(url + path, {
      method:'POST', signal:AbortSignal.timeout(7000),
      headers:{apikey:key, 'Content-Type':'application/json',
        ...(!key.startsWith('sb_') ? {Authorization:'Bearer '+key} : {})},
      body:JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('Upstream error');
    return response.json();
  }
  const worker = (args: object) => post('/functions/v1/swift-worker',anon,{
    initData:body.initData, action:'gacha', ...args,
  });
  const rpc = (args: object) => post('/rest/v1/rpc/gg_reader',service,{
    ...identity, p_action:body.action, ...args,
  });
  try {
    if (body.action === 'invite') {
      if (typeof body.username !== 'string' || !body.username.startsWith('@') || !username.test(body.username.slice(1))
        || typeof body.requestId !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.requestId))
        return fail('Проверь имя Telegram',400);
      const target = body.username.slice(1).toLowerCase();
      if (target === identity.p_username) return fail('Это твой username',400);
      const {code,limited} = await rpc({p_target:target});
      if (limited) return fail('Слишком много заявок. Подожди минуту.',429);
      if (!code) return fail('Игрок не найден. Попроси друга открыть игру или пришли заявку по коду.',404);
      const result = await worker({gachaAction:'requestFriend',requestId:body.requestId,params:{code}});
      if (!result.success) return fail('Проверь список друзей и заявки или используй код.',409);
      return reply({success:true,player:result.player,hub:result.hub});
    }
    if (body.action === 'save') {
      const patch = body.patch;
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)
        || !Object.entries(patch).every(([k,v]) => validField(k,v))) return fail('Проверь данные профиля',400);
      const {state} = await rpc({p_patch:patch});
      return reply({success:true,state});
    }
    const view = await worker({gachaAction:'view',requestId:crypto.randomUUID()}).catch(() => null);
    const social = view?.success ? view.hub?.social : null;
    const code = social?.friendCode;
    const {state} = await rpc({p_code:typeof code === 'string' && /^[A-F0-9]{12}$/i.test(code) ? code.toUpperCase() : null});
    const friends = Array.isArray(social?.friends)
      ? social.friends.map((f: {name:string}) => ({name:String(f.name || '').slice(0,64)})) : undefined;
    return reply({success:true,state,friends});
  } catch {
    return fail('Сервис профиля недоступен. Попробуй позже.',503);
  }
});
