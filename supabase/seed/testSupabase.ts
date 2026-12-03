import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error('Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no .env');
  process.exit(1);
}

const anonClient = createClient(url, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

async function runTests() {
  const { data: metrics, error: metricsError } = await anonClient
    .from('metric_definitions')
    .select('key');

  if (metricsError) {
    throw new Error(`Falha ao ler metric_definitions: ${metricsError.message}`);
  }

  console.log(`OK - metric_definitions acessível (${metrics.length} métricas encontradas)`);

  const { error: mvError } = await anonClient
    .from('position_metric_benchmarks')
    .select('metric_key')
    .limit(1);

  if (mvError) {
    throw new Error(`Falha ao ler position_metric_benchmarks: ${mvError.message}`);
  }

  console.log('OK - Materialized View position_metric_benchmarks acessível via anon');

  const { error: recordsError } = await anonClient
    .from('club_records_view')
    .select('record_key')
    .limit(1);

  if (recordsError) {
    throw new Error(`Falha ao ler club_records_view: ${recordsError.message}`);
  }

  console.log('OK - View club_records_view acessível via anon');

  const { error: insertError } = await anonClient.from('players').insert({
    slug: 'teste-rls-bloqueio',
    name: 'Teste RLS',
    position: 'FW',
  });

  if (!insertError) {
    throw new Error('FALHA DE SEGURANÇA: anon conseguiu inserir em players');
  }

  if (insertError.code !== '42501') {
    throw new Error(`Erro inesperado no bloqueio RLS: ${insertError.code} - ${insertError.message}`);
  }

  console.log('OK - RLS bloqueou INSERT público com código 42501');
  console.log('Todos os testes de fundação do Supabase passaram.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});