// Implementação do banco de dados local usando SQLite
import * as SQLite from 'expo-sqlite';

// Abre a conexão com o banco de dados
const abrirBanco = () => {
  return SQLite.openDatabase('agendaMaster.db');
};

// Inicializa o banco de dados com as tabelas necessárias
const inicializarBanco = () => {
  const db = abrirBanco();
  
  // Cria tabela de treinos
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS treinos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        descricao TEXT,
        diaSemana TEXT,
        horario TEXT,
        concluido INTEGER DEFAULT 0,
        dataCriacao TEXT
      );`
    );
  });
  
  // Cria tabela de alimentação
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS alimentacao (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        refeicao TEXT NOT NULL,
        descricao TEXT,
        horario TEXT,
        calorias INTEGER,
        proteinas REAL,
        carboidratos REAL,
        gorduras REAL,
        data TEXT
      );`
    );
  });
  
  // Cria tabela de consumo de água
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS agua (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quantidade INTEGER NOT NULL,
        data TEXT,
        horario TEXT
      );`
    );
  });
  
  // Cria tabela de medidas corporais
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS medidas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        peso REAL,
        altura REAL,
        cintura REAL,
        quadril REAL,
        braco REAL,
        perna REAL,
        data TEXT
      );`
    );
  });
  
  // Cria tabela para fotos de progresso
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS fotos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        uri TEXT NOT NULL,
        descricao TEXT,
        data TEXT
      );`
    );
  });
  
  // Cria tabela para configurações do usuário
  db.transaction(tx => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS configuracoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        metaAgua INTEGER DEFAULT 2000,
        tema TEXT DEFAULT 'escuro',
        notificacoes INTEGER DEFAULT 1
      );`
    );
    
    // Insere configurações padrão se não existirem
    tx.executeSql(
      `INSERT OR IGNORE INTO configuracoes (id, metaAgua, tema, notificacoes) 
       VALUES (1, 2000, 'escuro', 1);`
    );
  });
};

// Exporta as funções do banco de dados
export const bancoDados = {
  inicializar: inicializarBanco,
  obterConexao: abrirBanco,
};

// Funções para manipulação de treinos
export const treinosDB = {
  // Adicionar novo treino
  adicionarTreino: (treino) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO treinos (nome, descricao, diaSemana, horario, dataCriacao) 
           VALUES (?, ?, ?, ?, ?);`,
          [treino.nome, treino.descricao, treino.diaSemana, treino.horario, new Date().toISOString()],
          (_, resultado) => {
            resolve(resultado.insertId);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter todos os treinos
  obterTreinos: () => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM treinos ORDER BY diaSemana, horario;',
          [],
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Atualizar treino
  atualizarTreino: (treino) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `UPDATE treinos 
           SET nome = ?, descricao = ?, diaSemana = ?, horario = ?, concluido = ? 
           WHERE id = ?;`,
          [treino.nome, treino.descricao, treino.diaSemana, treino.horario, treino.concluido ? 1 : 0, treino.id],
          (_, { rowsAffected }) => {
            resolve(rowsAffected > 0);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Excluir treino
  excluirTreino: (id) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'DELETE FROM treinos WHERE id = ?;',
          [id],
          (_, { rowsAffected }) => {
            resolve(rowsAffected > 0);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  }
};

// Funções para manipulação de alimentação
export const alimentacaoDB = {
  // Adicionar nova refeição
  adicionarRefeicao: (refeicao) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO alimentacao (refeicao, descricao, horario, calorias, proteinas, carboidratos, gorduras, data) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            refeicao.refeicao, 
            refeicao.descricao, 
            refeicao.horario, 
            refeicao.calorias, 
            refeicao.proteinas, 
            refeicao.carboidratos, 
            refeicao.gorduras, 
            refeicao.data || new Date().toISOString().split('T')[0]
          ],
          (_, resultado) => {
            resolve(resultado.insertId);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter todas as refeições
  obterRefeicoes: (data) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM alimentacao WHERE data = ? ORDER BY horario;',
          [data],
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  }
};

// Funções para manipulação de água
export const aguaDB = {
  // Adicionar consumo de água
  adicionarConsumo: (quantidade) => {
    const db = abrirBanco();
    const data = new Date().toISOString().split('T')[0];
    const horario = new Date().toTimeString().split(' ')[0];
    
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO agua (quantidade, data, horario) 
           VALUES (?, ?, ?);`,
          [quantidade, data, horario],
          (_, resultado) => {
            resolve(resultado.insertId);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter consumo total de água do dia
  obterConsumoDiario: (data) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT SUM(quantidade) as total FROM agua WHERE data = ?;',
          [data],
          (_, { rows }) => {
            resolve(rows._array[0].total || 0);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter meta de água
  obterMetaAgua: () => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT metaAgua FROM configuracoes WHERE id = 1;',
          [],
          (_, { rows }) => {
            resolve(rows._array[0].metaAgua);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Atualizar meta de água
  atualizarMetaAgua: (meta) => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'UPDATE configuracoes SET metaAgua = ? WHERE id = 1;',
          [meta],
          (_, { rowsAffected }) => {
            resolve(rowsAffected > 0);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  }
};

// Funções para manipulação de medidas corporais
export const medidasDB = {
  // Adicionar novas medidas
  adicionarMedidas: (medidas) => {
    const db = abrirBanco();
    const data = new Date().toISOString().split('T')[0];
    
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO medidas (peso, altura, cintura, quadril, braco, perna, data) 
           VALUES (?, ?, ?, ?, ?, ?, ?);`,
          [
            medidas.peso, 
            medidas.altura, 
            medidas.cintura, 
            medidas.quadril, 
            medidas.braco, 
            medidas.perna, 
            data
          ],
          (_, resultado) => {
            resolve(resultado.insertId);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter histórico de medidas
  obterHistoricoMedidas: () => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM medidas ORDER BY data DESC;',
          [],
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  }
};

// Funções para manipulação de fotos
export const fotosDB = {
  // Adicionar nova foto
  adicionarFoto: (uri, descricao) => {
    const db = abrirBanco();
    const data = new Date().toISOString().split('T')[0];
    
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO fotos (uri, descricao, data) 
           VALUES (?, ?, ?);`,
          [uri, descricao, data],
          (_, resultado) => {
            resolve(resultado.insertId);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  },
  
  // Obter todas as fotos
  obterFotos: () => {
    const db = abrirBanco();
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM fotos ORDER BY data DESC;',
          [],
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, erro) => {
            reject(erro);
            return false;
          }
        );
      });
    });
  }
};