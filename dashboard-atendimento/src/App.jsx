import { useEffect, useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const dadosMock = {
  periodo: '06/05/2026 até 12/05/2026',
  totalAtendimentos: '4.820',
  variacaoAtendimentos: '+12% vs semana anterior',
  tempoResposta: '6 min',
  statusTempoResposta: 'Dentro da meta',
  taxaResolucao: '91%',
  statusResolucao: '+4% na semana',
  pendenciasMedicas: '37',
  statusPendencias: 'Ponto de atenção',
  atendentesAtivos: '25',
  presencaOperacional: '96%',
  faltasAtrasos: '3 registros',
  feedbacksRealizados: '11',
  resumo1:
    'A operação manteve estabilidade durante a semana, absorvendo o aumento da demanda sem impacto crítico na produtividade geral da equipe.',
  resumo2:
    'O principal ponto de atenção permanece relacionado à demora na confirmação médica para disponibilidade de consultas e exames.',
  resumo3:
    'Foram realizados ajustes operacionais internos para priorização de pendências e redistribuição estratégica da equipe.',
};

function normalizarDados(data) {
  if (!data || typeof data !== 'object') {
    return dadosMock;
  }

  return { ...dadosMock, ...data };
}

export default function App() {
  const [dados, setDados] = useState(dadosMock);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    async function carregarDados() {
      setCarregando(true);

      try {
        // TROQUE PELO ID DA SUA PLANILHA
        const response = await fetch(
          'https://opensheet.elk.sh/1OBWFWjUomV4zN3cdy2lv8zCp3f_sjIEl_dIK7sN3qS8/Sheet1'
        );

        if (!response.ok) {
          throw new Error('Erro ao carregar planilha');
        }

        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
          setDados(normalizarDados(data[0]));
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  const dadosSeguros = useMemo(() => normalizarDados(dados), [dados]);

  async function exportarPDF() {
    const elemento = document.getElementById('dashboard-pdf');

    const canvas = await html2canvas(elemento, {
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');

    const larguraPDF = 210;
    const alturaPDF = (canvas.height * larguraPDF) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, larguraPDF, alturaPDF);

    pdf.save('relatorio-semanal-atendimento.pdf');
  }

  const indicadores = [
    {
      titulo: 'Total de Atendimentos',
      valor: dadosSeguros.totalAtendimentos,
      status: dadosSeguros.variacaoAtendimentos,
    },
    {
      titulo: 'Tempo Médio de Resposta',
      valor: dadosSeguros.tempoResposta,
      status: dadosSeguros.statusTempoResposta,
    },
    {
      titulo: 'Taxa de Resolução',
      valor: dadosSeguros.taxaResolucao,
      status: dadosSeguros.statusResolucao,
    },
    {
      titulo: 'Pendências Médicas',
      valor: dadosSeguros.pendenciasMedicas,
      status: dadosSeguros.statusPendencias,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div id="dashboard-pdf" className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Semanal – Coordenação de Atendimento
            </h1>
            <p className="text-gray-500 mt-2">
              Operação de consultas e exames médicos
            </p>
          </div>

          <button
            onClick={exportarPDF}
            className="bg-black text-white rounded-2xl px-6 py-4"
          >
            Exportar PDF
          </button>
        </div>

        {carregando && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 rounded-2xl p-4">
            Atualizando dados da planilha...
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm p-8 border border-gray-200">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Resumo Geral da Operação
              </h2>
              <p className="text-gray-500 mt-2">
                Monitoramento semanal da equipe de atendimento
              </p>
            </div>

            <div className="bg-gray-100 rounded-2xl px-5 py-3 border border-gray-200">
              <p className="text-sm text-gray-500">Período</p>
              <p className="font-semibold text-gray-900">
                {dadosSeguros.periodo}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {indicadores.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200"
            >
              <p className="text-sm text-gray-500">{card.titulo}</p>

              <h2 className="text-4xl font-bold text-gray-900 mt-3">
                {card.valor}
              </h2>

              <p className="text-sm text-gray-600 mt-4">{card.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
