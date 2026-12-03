import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// Opcional, apenas local. Nunca use prefixo EXPO_PUBLIC_ nesta chave.
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey) {
  console.error('Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const anon = createClient(url, anonKey, opts);
const admin = serviceKey ? createClient(url, serviceKey, opts) : null;

const failures = [];
const ok = (msg) => console.log(`OK    - ${msg}`);
const fail = (msg) => { failures.push(msg); console.error(`FALHA - ${msg}`); };

const READABLE = [
  'players', 'player_club_stints', 'player_career_stats', 'player_season_stats',
  'player_honors', 'metric_definitions', 'curated_duels', 'catalog_metadata',
  'position_metric_benchmarks', 'club_records_view',
];

const countOf = async (client, table) =>
  client.from(table).select('*', { count: 'exact', head: true });

async function testReads() {
  for (const table of READABLE) {
    const { count, error } = await countOf(anon, table);
    if (error) { fail(`anon não lê ${table}: ${error.message}`); continue; }

    if (admin) {
      const { count: real, error: adminErr } = await countOf(admin, table);
      if (adminErr) { fail(`service_role não lê ${table}: ${adminErr.message}`); continue; }
      if (count !== real) {
        fail(`${table}: anon vê ${count} linhas, service_role vê ${real} (policy de SELECT ausente?)`);
        continue;
      }
    }
    ok(`${table} legível via anon (${count} linhas)`);
  }
}

const WRITE_PROBES = {
  players: { slug: 'teste-rls', name: 'Teste RLS', position: 'FW' },
  catalog_metadata: { id: 2, version: 999, content_hash: 'attack' },
  curated_duels: { headline: 'teste', category_tags: [], display_order: 1 },
  player_honors: { title: 'teste', year: 2000, competition: 'teste' },
  metric_definitions: { key: 'teste_rls', label: 'x', short_label: 'x', positions: ['FW'], description: 'x' },
};

async function testInsertsBlocked() {
  for (const [table, payload] of Object.entries(WRITE_PROBES)) {
    const { error } = await anon.from(table).insert(payload);
    if (!error) { fail(`SEGURANÇA: anon inseriu em ${table}`); continue; }
    if (error.code !== '42501') {
      fail(`${table}: erro inesperado ${error.code} - ${error.message}`);
      continue;
    }
    ok(`INSERT bloqueado em ${table} (42501: ${error.message})`);
  }
}

async function testUpdateDeleteBlocked() {
  if (!admin) {
    console.warn('AVISO - sem SUPABASE_SERVICE_ROLE_KEY: teste de UPDATE/DELETE ignorado');
    return;
  }
  const { data: before } = await admin.from('catalog_metadata').select('version').eq('id', 1).single();
  if (!before) { fail('catalog_metadata sem linha id=1 (insira a versão inicial)'); return; }

  await anon.from('catalog_metadata').update({ version: before.version + 100 }).eq('id', 1);
  await anon.from('catalog_metadata').delete().eq('id', 1);

  const { data: after } = await admin.from('catalog_metadata').select('version').eq('id', 1).single();
  if (!after) fail('SEGURANÇA: anon deletou catalog_metadata');
  else if (after.version !== before.version) fail('SEGURANÇA: anon alterou catalog_metadata.version');
  else ok('UPDATE e DELETE de anon não alteraram catalog_metadata');
}

await testReads();
await testInsertsBlocked();
await testUpdateDeleteBlocked();

if (failures.length) {
  console.error(`\n${failures.length} falha(s) encontradas.`);
  process.exit(1);
}
console.log('\nTodos os testes de fundação do Supabase passaram.');