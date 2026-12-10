import { useState, type FormEvent } from 'react';
import { Leaf, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import { formatUserRoleLabel, getRoleCapabilitySummary } from '../utils/permissions';

export function LoginPage() {
  const { availableProfiles, loginWithEmail, loginAsProfile } = useAuth();
  const { data } = useHorta();
  const navigate = useNavigate();

  const [email, setEmail] = useState('coordenacao@ufrn.br');
  const [password, setPassword] = useState('horta2026');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = loginWithEmail(email, password);
    if (result.ok) {
      navigate('/', { replace: true });
    } else if (result.error) {
      setError(result.error);
    }
  };

  const handleQuickEnter = (personId: string) => {
    loginAsProfile(personId);
    navigate('/', { replace: true });
  };

  return (
    <div className="app-shell px-4 py-6 space-y-5 animate-view">
      {/* Cabeçalho institucional */}
      <header className="bg-forest text-white rounded-[24px] p-5 shadow-md relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sage text-forest flex items-center justify-center shrink-0">
            <Leaf className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="font-display font-extrabold text-[11px] tracking-[0.08em] text-sage uppercase">
              Horta Comunitária · UFRN
            </p>
            <p className="text-xs text-white/80 font-medium mt-0.5">
              Semestre {data.semester} · Gestão de Pessoas e Atividades
            </p>
          </div>
        </div>

        <h1 className="font-display text-2xl font-extrabold mt-4 leading-snug">
          Acesse seu espaço na horta
        </h1>
        <p className="text-xs text-sage/90 mt-1.5 leading-relaxed">
          Cada perfil visualiza ações e espaços compatíveis com sua função na hierarquia da horta.
        </p>
      </header>

      {/* Acesso rápido por perfil (1 toque para demonstração) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-forest" aria-hidden="true" />
            <h2 className="font-display font-bold text-base text-ink">
              Acesso rápido por perfil
            </h2>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-sage text-forest px-2 py-0.5 rounded-full">
            Modo demo
          </span>
        </div>

        <div className="space-y-2">
          {availableProfiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => handleQuickEnter(profile.id)}
              className="w-full bg-white border border-line rounded-2xl p-3.5 text-left hover:border-forest/40 active:scale-[0.99] transition shadow-2xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className="font-semibold text-sm text-ink">{profile.name}</span>
                  <span className="text-[11px] font-semibold bg-sage-soft text-forest border border-sage-border px-2 py-0.5 rounded-full">
                    {formatUserRoleLabel(profile)}
                  </span>
                </div>
                {profile.status === 'A revalidar' ? (
                  <StatusBadge status="A revalidar" />
                ) : (
                  <span className="text-xs font-bold text-forest shrink-0">Entrar →</span>
                )}
              </div>
              <p className="text-[11px] text-ink-muted leading-snug">
                {getRoleCapabilitySummary(profile)}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Formulário de login por e-mail/senha mockado */}
      <section className="bg-white border border-line rounded-[20px] p-4 space-y-3.5 shadow-2xs">
        <div>
          <h2 className="font-display font-bold text-sm text-ink">Entrar com e-mail e senha</h2>
          <p className="text-[11px] text-ink-muted mt-0.5">
            Login simulado: use qualquer e-mail cadastrado (ex.: <code>gabriel@ufrn.br</code>) e
            qualquer senha.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-ink mb-1">
              E-mail institucional ou de contato
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@ufrn.br"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-ink mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-danger-bg border border-danger-border rounded-xl p-3 text-xs text-danger-text font-medium"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition shadow-xs"
          >
            Entrar na plataforma
          </button>
        </form>
      </section>

      {/* Link para fluxo de Novo Visitante (Sprint 2 - Issue #9) */}
      <button
        type="button"
        onClick={() => navigate('/visitante')}
        className="w-full min-h-[48px] bg-sage-soft border border-sage-border rounded-2xl px-4 py-3 flex items-center justify-between text-left hover:bg-sage active:scale-[0.99] transition"
      >
        <div className="flex items-center gap-2.5">
          <UserPlus className="w-4 h-4 text-forest shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-forest">Primeira visita à horta?</p>
            <p className="text-[11px] text-ink-muted">
              Preencha o questionário de entrada (Visitante · D09)
            </p>
          </div>
        </div>
        <span className="text-forest text-sm font-bold">→</span>
      </button>
    </div>
  );
}
