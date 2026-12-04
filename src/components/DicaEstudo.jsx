import { useState, useEffect } from 'react';

function Pomodoro() {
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

  return (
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
  );
}

export default Pomodoro;