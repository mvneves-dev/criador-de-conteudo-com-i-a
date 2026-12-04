import { useEffect, useState } from "react";
import { ia, lerConfiguracaoApi, salvarConfiguracaoApi, type ConfiguracaoApi } from "../nucleo";
import { btnP, btnS, campo, cartao, rotulo } from "../lib/ui";

const PADRAO: ConfiguracaoApi = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

function mensagemErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : "Não foi possível concluir a operação.";
}

export default function IntegracoesApi() {
  const [config, setConfig] = useState(PADRAO);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [testando, setTestando] = useState(false);

  useEffect(() => {
    try {
      setConfig(lerConfiguracaoApi());
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }, []);

  function salvar() {
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      setConfig(lerConfiguracaoApi());
      setSucesso("Configuração salva neste navegador.");
    } catch (falha) {
      setErro(mensagemErro(falha));
    }
  }

  async function testar() {
    setTestando(true);
    setErro("");
    setSucesso("");
    try {
      salvarConfiguracaoApi(config);
      const resposta = await ia.perguntar(
        "Responda apenas: Conexão estabelecida.",
        { systemPrompt: "Esta é uma verificação de conexão. Siga literalmente a instrução do usuário." },
      );
      setConfig(lerConfiguracaoApi());
      setSucesso(`A API respondeu: ${resposta}`);
    } catch (falha) {
      setErro(mensagemErro(falha));
    } finally {
      setTestando(false);
    }
  }

  return (
    <div className="space-y-4 p-4 lg:p-8">
      <header>
        <h1 className="text-xl font-semibold">Integrações / API</h1>
        <p className="mt-1 text-sm text-neutral-400">Configure um endpoint compatível com OpenAI Chat Completions para gerar rascunhos a partir do briefing.</p>
      </header>
      <section className={`${cartao} space-y-4`}>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className={rotulo}>Chave de API</label>
            <input
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              className={campo}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="sk-..."
            />
          </div>
          <div>
            <label className={rotulo}>Modelo</label>
            <input className={campo} value={config.model} onChange={(e) => setConfig({ ...config, model: e.target.value })} placeholder="gpt-4o-mini" />
          </div>
        </div>
        <div>
          <label className={rotulo}>URL Base</label>
          <input className={campo} type="url" value={config.baseUrl} onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" />
          <p className="mt-1 text-xs text-neutral-400">Informe a URL base do provedor, sem /chat/completions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnS} onClick={salvar}>Salvar configuração</button>
          <button type="button" className={btnP} onClick={testar} disabled={testando}>{testando ? "Testando..." : "Testar conexão"}</button>
        </div>
        {erro && <p role="alert" className="text-sm text-red-300">{erro}</p>}
        {sucesso && <p role="status" className="text-sm text-lime-300">{sucesso}</p>}
      </section>
      <div className="space-y-3">
        <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
          A chave é armazenada no localStorage deste navegador, sem criptografia. Não use credenciais de produção em dispositivos compartilhados. Variáveis VITE_* também ficam expostas no bundle.
        </p>
        <p className="text-sm text-neutral-400">OpenAI, Groq, OpenRouter e servidores compatíveis como Ollama podem ser usados com URL e modelo correspondentes. Para servidor local sem chave, use localhost ou 127.0.0.1 e habilite CORS.</p>
        <p className="text-sm text-neutral-400">Ao gerar conteúdo, o briefing é enviado ao provedor configurado. O teste de conexão envia apenas uma solicitação de teste. A revisão do texto e a publicação continuam manuais.</p>
      </div>
    </div>
  );
}
