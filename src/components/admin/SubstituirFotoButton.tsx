"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { enviarFoto, substituirFoto } from "@/app/actions/obras";
import { LIMITE_ENVIO, TIPOS_ACEITOS, prepararArquivo } from "./FotosUploader";

/**
 * Troca uma foto específica da galeria por outra, mantendo a posição dela.
 * As demais fotos não são tocadas.
 */
export function SubstituirFotoButton({
  fotoId,
  empreendimentoId,
}: {
  fotoId: string;
  empreendimentoId: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);

  async function trocar(arquivoOriginal: File) {
    setEnviando(true);
    try {
      const arquivo = await prepararArquivo(arquivoOriginal);
      if (arquivo.size > LIMITE_ENVIO) {
        window.alert("A foto tem mais de 4 MB. Reduza o tamanho e tente de novo.");
        return;
      }
      const dados = new FormData();
      dados.set("empreendimento_id", empreendimentoId);
      dados.set("foto", arquivo);
      const envio = await enviarFoto(dados);
      if (!envio.ok || !envio.id) {
        window.alert(envio.erro ?? "Não foi possível enviar a foto.");
        return;
      }
      const troca = await substituirFoto(fotoId, envio.id);
      if (!troca.ok) window.alert(troca.erro ?? "Não foi possível substituir a foto.");
      router.refresh();
    } catch {
      window.alert("Falha de conexão. Tente de novo.");
    } finally {
      setEnviando(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <button
        type="button"
        title="Substituir esta foto"
        aria-label="Substituir esta foto"
        disabled={enviando}
        onClick={() => inputRef.current?.click()}
        className="absolute top-1 left-1 w-7 h-7 flex items-center justify-center rounded-full bg-black/55 text-white text-[14px] leading-none hover:bg-black/75 transition-colors disabled:opacity-60"
      >
        ⇄
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={TIPOS_ACEITOS}
        className="hidden"
        onChange={(e) => {
          const arquivo = e.target.files?.[0];
          if (arquivo) void trocar(arquivo);
        }}
      />
      {enviando && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white text-[11px]">
          Trocando…
        </div>
      )}
    </>
  );
}
