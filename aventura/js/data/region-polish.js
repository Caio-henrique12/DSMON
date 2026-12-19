/* Edição de mapas — as regras existentes continuam sendo a fonte de verdade.
 * Retira somente placas de identificação, mantendo avisos, tesouros e missões.
 */
(()=>{
  const onlyAreaNames=new Set(['TRILHA DAS VARIÁVEIS','FLORESTA DOS ALGORITMOS','VILA ALGORITMIA']);
  for(const [mapId,map] of Object.entries(MAPS)){
    if(!map.outdoor||!map.signs)continue;
    for(const [key,label] of Object.entries(map.signs)){
      if(typeof label!=='string'||label.startsWith('__'))continue;
      const header=label.split('\n')[0].trim().toLocaleUpperCase('pt-BR');
      const isNameOnly=header===map.name.toLocaleUpperCase('pt-BR') && label.split('\n').length<3 && !/AVISO|CUIDADO|ENTRADA|LOJA|CENTRO|SAÍDA|NORTE|SUL/i.test(label.slice(header.length));
      // Keep signs containing clues and exploration lore; these still have a function.
      if(isNameOnly){
        // Remove the sign physical obstacle too (avoid invisible collision).
        const [x,y]=key.split(',').map(Number);
        const row=map.rows[y];if(row&&row[x]==='s'){
          map.rows[y]=row.slice(0,x)+'.'+row.slice(x+1);
        }
        delete map.signs[key];
      }
    }
  }
})();

/* Rota de acesso redesenhada com bifurcações, preservando encontros e recompensas. */
MAPS.route2.rows=["TTTTTTTTT::TTTTTTTTT", "TTTTTTTT:::TTTTTTTTT", "TTT::::::::TTTTTTTTT", "TT:s::::::::TTTTTTTT", "TT:::::Tt:::TTttTTTT", "TT::::::::::::...TTT", "TTT::::::::T::...TTT", "TTTT::..:::Tt:...TTT", "TTt:::.:::tTtTt:::TT", "TT...:.:::TTTTT::tTT", "TT.s.TT::::...T::tTT", "TT...TT:::::...::TTT", "TT::::::::::...::TTT", "TTT::::::T.::..:::TT", "TTTTT:::tTT.:.::::TT", "TTTt:::tTTT:::TT::TT", "TTT::...TT::::TT:::T", "TTTT:...T:::::::::TT", "TTTT:...:::::::::TTT", "TTTTT:::::::Ttt:tTTT", "TTTTTTTT:::TTTTTTTTT", "TTTTTTTTT::TTTTTTTTT"];
MAPS.route2.signs['3,3']='TRILHA DAS VARIÁVEIS\nOs atalhos laterais escondem recursos. Siga ao norte para entrar na Floresta dos Algoritmos.';

/* Rota de acesso redesenhada com bifurcações, preservando encontros e recompensas. */
MAPS.route2.rows=["TTTTTTTTT::TTTTTTTTT", "TTTTTTTT:::TTTTTTTTT", "TTT::::::::TTTTTTTTT", "TT:s::::::::TTTTTTTT", "TT:::::Tt:::TTttTTTT", "TT::::::::::::...TTT", "TTT::::::::T::...TTT", "TTTT::..:::Tt:...TTT", "TTt:::.:::tTtTt:::TT", "TT...:.:::TTTTT::tTT", "TT.s.TT::::...T::tTT", "TT...TT:::::...::TTT", "TT::::::::::...::TTT", "TTT::::::T.::..:::TT", "TTTTT:::tTT.:.::::TT", "TTTt:::tTTT:::TT::TT", "TTT::...TT::::TT:::T", "TTTT:...T:::::::::TT", "TTTT:...:::::::::TTT", "TTTTT:::::::Ttt:tTTT", "TTTTTTTT:::TTTTTTTTT", "TTTTTTTTT::TTTTTTTTT"];
MAPS.route2.signs['3,3']='TRILHA DAS VARIÁVEIS\nOs atalhos laterais escondem recursos. Siga ao norte para entrar na Floresta dos Algoritmos.';

/* Rota de acesso redesenhada com bifurcações, preservando encontros e recompensas. */
MAPS.route2.rows=["TTTTTTTTT::TTTTTTTTT", "TTTTTTTT:::TTTTTTTTT", "TTT::::::::TTTTTTTTT", "TT:s::::::::TTTTTTTT", "TT:::::Tt:::TTttTTTT", "TT::::::::::::...TTT", "TTT::::::::T::...TTT", "TTTT::..:::Tt:...TTT", "TTt:::.:::tTtTt:::TT", "TT...:.:::TTTTT::tTT", "TT.s.TT::::...T::tTT", "TT...TT:::::...::TTT", "TT::::::::::...::TTT", "TTT::::::T.::..:::TT", "TTTTT:::tTT.:.::::TT", "TTTt:::tTTT:::TT::TT", "TTT::...TT::::TT:::T", "TTTT:...T:::::::::TT", "TTTT:...:::::::::TTT", "TTTTT:::::::Ttt:tTTT", "TTTTTTTT:::TTTTTTTTT", "TTTTTTTTT::TTTTTTTTT"];
MAPS.route2.signs['3,3']='TRILHA DAS VARIÁVEIS\nOs atalhos laterais escondem recursos. Siga ao norte para entrar na Floresta dos Algoritmos.';

/* Rota de acesso redesenhada com bifurcações, preservando encontros e recompensas. */
MAPS.route2.rows=["TTTTTTTTT::TTTTTTTTT", "TTTTTTTT:::TTTTTTTTT", "TTT::::::::TTTTTTTTT", "TT:s::::::::TTTTTTTT", "TT:::::Tt:::TTttTTTT", "TT::::::::::::...TTT", "TTT::::::::T::...TTT", "TTTT::..:::Tt:...TTT", "TTt:::.:::tTtTt:::TT", "TT...:.:::TTTTT::tTT", "TT.s.TT::::...T::tTT", "TT...TT:::::...::TTT", "TT::::::::::...::TTT", "TTT::::::T.::..:::TT", "TTTTT:::tTT.:.::::TT", "TTTt:::tTTT:::TT::TT", "TTT::...TT::::TT:::T", "TTTT:...T:::::::::TT", "TTTT:...:::::::::TTT", "TTTTT:::::::Ttt:tTTT", "TTTTTTTT:::TTTTTTTTT", "TTTTTTTTT::TTTTTTTTT"];
MAPS.route2.signs['3,3']='TRILHA DAS VARIÁVEIS\nOs atalhos laterais escondem recursos. Siga ao norte para entrar na Floresta dos Algoritmos.';
