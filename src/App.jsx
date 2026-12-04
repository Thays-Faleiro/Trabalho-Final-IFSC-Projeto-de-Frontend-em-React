import { useState, useEffect } from 'react';
import './App.css';

const frasesConcurseiro = [
  'A aprovação não é para os mais inteligentes, é para os que não desistem.',
  'Constância vence intensidade. Estude um pouco todos os dias, mesmo sem vontade.',
  'O cansaço passa, mas a nomeação no Diário Oficial é para sempre.',
  'Cada página lida e cada questão resolvida é um degrau a menos até a sua posse.',
  'Não compare o seu bastidor com o palco de quem já foi aprovado. Faça a sua parte hoje.',
  'Disciplina é fazer o que precisa ser feito, mesmo quando você não quer fazer.',
  'Você não precisa estudar 12 horas por dia, precisa estudar todos os dias com qualidade.',
  'A dor do estudo é temporária; o orgulho da aprovação dura a vida inteira.',
  'Errou a questão hoje? Ótimo, é um erro a menos no dia da sua prova.',
  'Foco no edital: quem tem um porquê enfrenta qualquer como.'
];

const materiasIniciais = [
  {
    id: 1,
    nome: 'Crase',
    concluida: false,
    resumo:
      'Regra de Ouro: troque a palavra feminina por uma masculina; se virar "ao", tem crase. Lugares: "Vou a, volto da, crase há! Vou a, volto de, crase pra quê?". Proibido antes de verbo, palavra masculina e "a" no singular antes de plural.',
    flashcards: [
      {
        pergunta: 'Qual o macete para saber se há crase antes de nomes de lugares?',
        resposta: 'Usar o verbo VOLTAR: se "volto DA", tem crase (Vou à Bahia). Se "volto DE", não tem crase (Vou a Curitiba).'
      },
      {
        pergunta: 'Cite 3 casos em que o uso da crase é PROIBIDO:',
        resposta: 'Antes de verbos ("a partir"), antes de palavras masculinas ("a cavalo") e entre palavras repetidas ("face a face").'
      },
      {
        pergunta: 'Por que não há crase em "Refiro-me a pessoas comprometidas"?',
        resposta: 'Porque o "a" está no singular antes de uma palavra no plural (existe apenas preposição, sem artigo).'
      }
    ]
  }
];

function App() {
  // --- Frases Motivacionais ---
  const [dica, setDica] = useState('Carregando motivação...');
  const [indiceAtual, setIndiceAtual] = useState(0);

  const buscarDica = async () => {
    setDica('Carregando nova frase...');
    try {
      const resposta = await fetch('https://dummyjson.com/quotes/random');
      await resposta.json();

      let novoIndice;
      do {
        novoIndice = Math.floor(Math.random() * frasesConcurseiro.length);
      } while (novoIndice === indiceAtual && frasesConcurseiro.length > 1);

      setIndiceAtual(novoIndice);
      setDica(frasesConcurseiro[novoIndice]);
    } catch (erro) {
      setDica(frasesConcurseiro[0]);
    }
  };

  useEffect(() => {
    buscarDica();
  }, []);

  // --- Cronômetro Pomodoro ---
  const [segundos, setSegundos] = useState(25 * 60);
  const [ativo, setAtivo] = useState(false);
  const [modo, setModo] = useState('foco');

  useEffect(() => {
    let intervalo = null;

    if (ativo && segundos > 0) {
      intervalo = setInterval(() => {
        setSegundos((prev) => prev - 1);
      }, 1000);
    } else if (segundos === 0) {
      setAtivo(false);
      alert(
        modo === 'foco'
          ? 'Tempo de estudo concluído! Hora de descansar 5 minutos.'
          : 'Pausa terminada! Vamos voltar aos estudos!'
      );
    }

    return () => clearInterval(intervalo);
  }, [ativo, segundos, modo]);

  const trocarModo = (novoModo) => {
    setAtivo(false);
    setModo(novoModo);
    setSegundos(novoModo === 'foco' ? 25 * 60 : 5 * 60);
  };

  const minutosFormatados = String(Math.floor(segundos / 60)).padStart(2, '0');
  const segundosFormatados = String(segundos % 60).padStart(2, '0');

  // --- Lista de Matérias, Resumos e Baralho de Flashcards ---
  const [materias, setMaterias] = useState(() => {
    const salvas = localStorage.getItem('minhas_materias_v3');
    return salvas ? JSON.parse(salvas) : materiasIniciais;
  });

  const [novaMateria, setNovaMateria] = useState('');
  const [materiaAberta, setMateriaAberta] = useState(1);
  const [novaPergunta, setNovaPergunta] = useState('');
  const [novaResposta, setNovaResposta] = useState('');
  const [cardAtual, setCardAtual] = useState({});
  const [mostrarResposta, setMostrarResposta] = useState({});

  useEffect(() => {
    localStorage.setItem('minhas_materias_v3', JSON.stringify(materias));
  }, [materias]);

  const adicionarMateria = (e) => {
    e.preventDefault();
    if (novaMateria.trim() === '') return;

    const item = {
      id: Date.now(),
      nome: novaMateria,
      concluida: false,
      resumo: '',
      flashcards: [],
    };

    setMaterias([...materias, item]);
    setNovaMateria('');
    setMateriaAberta(item.id);
  };

  const alternarConclusao = (id) => {
    setMaterias(
      materias.map((m) =>
        m.id === id ? { ...m, concluida: !m.concluida } : m
      )
    );
  };

  const atualizarResumo = (id, valor) => {
    setMaterias(
      materias.map((m) => (m.id === id ? { ...m, resumo: valor } : m))
    );
  };

  const adicionarFlashcard = (id) => {
    if (novaPergunta.trim() === '' || novaResposta.trim() === '') return;

    setMaterias(
      materias.map((m) =>
        m.id === id
          ? {
              ...m,
              flashcards: [
                ...m.flashcards,
                { pergunta: novaPergunta, resposta: novaResposta },
              ],
            }
          : m
      )
    );
    setNovaPergunta('');
    setNovaResposta('');
  };

  const proximoCard = (id, totalCards) => {
    const atual = cardAtual[id] || 0;
    const proximo = (atual + 1) % totalCards;
    setCardAtual({ ...cardAtual, [id]: proximo });
    setMostrarResposta({ ...mostrarResposta, [id]: false });
  };

  const removerMateria = (id) => {
    setMaterias(materias.filter((m) => m.id !== id));
    if (materiaAberta === id) setMateriaAberta(null);
  };

  const totalConcluidas = materias.filter((m) => m.concluida).length;

  return (
    <div className="container">
      <h1>📚 Central do Concurseiro</h1>

      <div className="card-dica">
        <h3>🎯 Foco na Aprovação</h3>
        <p>"{dica}"</p>
        <button onClick={buscarDica}>Nova Frase</button>
      </div>

      <div className="card-pomodoro">
        <div className="pomodoro-abas">
          <button
            className={modo === 'foco' ? 'ativo' : ''}
            onClick={() => trocarModo('foco')}
          >
            ⏱️ Foco (25m)
          </button>
          <button
            className={modo === 'pausa' ? 'ativo' : ''}
            onClick={() => trocarModo('pausa')}
          >
            ☕ Pausa (5m)
          </button>
        </div>

        <div className="pomodoro-relogio">
          {minutosFormatados}:{segundosFormatados}
        </div>

        <div className="pomodoro-controles">
          <button onClick={() => setAtivo(!ativo)} className="btn-iniciar">
            {ativo ? 'Pausar' : 'Iniciar'}
          </button>
          <button onClick={() => trocarModo(modo)} className="btn-zerar">
            Zerar
          </button>
        </div>
      </div>

      <div className="resumo-progresso">
        Progresso: {totalConcluidas} de {materias.length} tópicos concluídos
      </div>

      <form onSubmit={adicionarMateria}>
        <input
          type="text"
          placeholder="Nova matéria ou tópico (ex: Verbos)..."
          value={novaMateria}
          onChange={(e) => setNovaMateria(e.target.value)}
        />
        <button type="submit">Adicionar</button>
      </form>

      <ul>
        {materias.map((materia) => {
          const indiceCard = cardAtual[materia.id] || 0;
          const cardSelecionado = materia.flashcards[indiceCard];

          return (
            <li
              key={materia.id}
              className={
                materia.concluida ? 'item-estudo concluida' : 'item-estudo'
              }
            >
              <div className="item-topo">
                <span onClick={() => alternarConclusao(materia.id)}>
                  {materia.concluida ? '✅ ' : '⬜ '}
                  {materia.nome}
                </span>

                <div className="item-acoes">
                  <button
                    type="button"
                    className="btn-estudar"
                    onClick={() =>
                      setMateriaAberta(
                        materiaAberta === materia.id ? null : materia.id
                      )
                    }
                  >
                    {materiaAberta === materia.id ? 'Fechar' : 'Estudar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removerMateria(materia.id)}
                    className="btn-excluir"
                  >
                    Excluir
                  </button>
                </div>
              </div>

              {materiaAberta === materia.id && (
                <div className="painel-estudo">
                  <label>📝 Resumo / Macete:</label>
                  <textarea
                    rows="3"
                    placeholder="Escreva aqui os pontos principais ou macetes..."
                    value={materia.resumo}
                    onChange={(e) =>
                      atualizarResumo(materia.id, e.target.value)
                    }
                  />

                  <div className="flashcard-box">
                    <label>
                      🧠 Flashcards de Revisão ({materia.flashcards.length}{' '}
                      cadastrados):
                    </label>
                    <input
                      type="text"
                      placeholder="Nova pergunta..."
                      value={novaPergunta}
                      onChange={(e) => setNovaPergunta(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Resposta..."
                      value={novaResposta}
                      onChange={(e) => setNovaResposta(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-estudar"
                      onClick={() => adicionarFlashcard(materia.id)}
                    >
                      + Adicionar ao Baralho
                    </button>

                    {cardSelecionado && (
                      <div className="flashcard-teste">
                        <small style={{ color: '#64748b' }}>
                          Card {indiceCard + 1} de {materia.flashcards.length}
                        </small>
                        <p>
                          <strong>Pergunta:</strong> {cardSelecionado.pergunta}
                        </p>
                        {mostrarResposta[materia.id] && (
                          <p className="flashcard-resposta">
                            <strong>Resposta:</strong>{' '}
                            {cardSelecionado.resposta}
                          </p>
                        )}
                        <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                          <button
                            type="button"
                            className="btn-revelar"
                            onClick={() =>
                              setMostrarResposta({
                                ...mostrarResposta,
                                [materia.id]: !mostrarResposta[materia.id],
                              })
                            }
                          >
                            {mostrarResposta[materia.id]
                              ? 'Esconder Resposta'
                              : 'Revelar Resposta'}
                          </button>
                          {materia.flashcards.length > 1 && (
                            <button
                              type="button"
                              className="btn-estudar"
                              onClick={() =>
                                proximoCard(
                                  materia.id,
                                  materia.flashcards.length
                                )
                              }
                            >
                              Próxima Pergunta ➡️
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default App;