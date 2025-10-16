import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { treinosDB } from '../banco/bancoDados';
import { temaEscuro } from '../estilos/temas';

const TelaTreinos = () => {
  const [treinos, setTreinos] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [treinoAtual, setTreinoAtual] = useState(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [diaSemana, setDiaSemana] = useState('');
  const [horario, setHorario] = useState('');
  const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  // Carrega os treinos ao iniciar a tela
  useEffect(() => {
    carregarTreinos();
  }, []);

  // Função para carregar os treinos do banco de dados
  const carregarTreinos = async () => {
    try {
      const treinosCarregados = await treinosDB.obterTreinos();
      setTreinos(treinosCarregados);
    } catch (erro) {
      console.error('Erro ao carregar treinos:', erro);
    }
  };

  // Função para abrir o modal de adicionar/editar treino
  const abrirModal = (treino = null) => {
    if (treino) {
      setTreinoAtual(treino);
      setNome(treino.nome);
      setDescricao(treino.descricao || '');
      setDiaSemana(treino.diaSemana);
      setHorario(treino.horario);
    } else {
      setTreinoAtual(null);
      setNome('');
      setDescricao('');
      setDiaSemana('');
      setHorario('');
    }
    setModalVisivel(true);
  };

  // Função para salvar um treino
  const salvarTreino = async () => {
    try {
      if (treinoAtual) {
        // Atualiza treino existente
        await treinosDB.atualizarTreino({
          id: treinoAtual.id,
          nome,
          descricao,
          diaSemana,
          horario,
          concluido: treinoAtual.concluido
        });
      } else {
        // Adiciona novo treino
        await treinosDB.adicionarTreino({
          nome,
          descricao,
          diaSemana,
          horario
        });
      }
      setModalVisivel(false);
      carregarTreinos();
    } catch (erro) {
      console.error('Erro ao salvar treino:', erro);
    }
  };

  // Função para excluir um treino
  const excluirTreino = async (id) => {
    try {
      await treinosDB.excluirTreino(id);
      carregarTreinos();
    } catch (erro) {
      console.error('Erro ao excluir treino:', erro);
    }
  };

  // Função para marcar treino como concluído/não concluído
  const alternarConclusao = async (treino) => {
    try {
      await treinosDB.atualizarTreino({
        ...treino,
        concluido: treino.concluido ? 0 : 1
      });
      carregarTreinos();
    } catch (erro) {
      console.error('Erro ao atualizar status do treino:', erro);
    }
  };

  // Renderiza um item da lista de treinos
  const renderizarItem = ({ item }) => (
    <View style={styles.cartaoTreino}>
      <TouchableOpacity 
        style={styles.botaoConcluido}
        onPress={() => alternarConclusao(item)}
      >
        <Ionicons 
          name={item.concluido ? 'checkmark-circle' : 'ellipse-outline'} 
          size={24} 
          color={item.concluido ? temaEscuro.cores.sucesso : temaEscuro.cores.textoSecundario} 
        />
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.conteudoTreino}
        onPress={() => abrirModal(item)}
      >
        <Text style={[
          styles.nomeTreino, 
          item.concluido && styles.textoRiscado
        ]}>
          {item.nome}
        </Text>
        
        {item.descricao ? (
          <Text style={styles.descricaoTreino}>{item.descricao}</Text>
        ) : null}
        
        <View style={styles.infoTreino}>
          <Text style={styles.diaHorario}>
            <Ionicons name="calendar-outline" size={14} color={temaEscuro.cores.textoSecundario} /> {item.diaSemana}
          </Text>
          <Text style={styles.diaHorario}>
            <Ionicons name="time-outline" size={14} color={temaEscuro.cores.textoSecundario} /> {item.horario}
          </Text>
        </View>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.botaoExcluir}
        onPress={() => excluirTreino(item.id)}
      >
        <Ionicons name="trash-outline" size={22} color={temaEscuro.cores.erro} />
      </TouchableOpacity>
    </View>
  );

  // Renderiza o seletor de dia da semana
  const renderizarSeletorDia = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.seletorDiasContainer}
    >
      {diasSemana.map((dia) => (
        <TouchableOpacity
          key={dia}
          style={[
            styles.botaoDia,
            diaSemana === dia && styles.botaoDiaSelecionado
          ]}
          onPress={() => setDiaSemana(dia)}
        >
          <Text style={[
            styles.textoDia,
            diaSemana === dia && styles.textoDiaSelecionado
          ]}>
            {dia}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Lista de treinos */}
      {treinos.length > 0 ? (
        <FlatList
          data={treinos}
          renderItem={renderizarItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.lista}
        />
      ) : (
        <View style={styles.semTreinos}>
          <Ionicons name="fitness-outline" size={64} color={temaEscuro.cores.textoSecundario} />
          <Text style={styles.textoSemTreinos}>Nenhum treino cadastrado</Text>
          <Text style={styles.subtextoSemTreinos}>Toque no botão + para adicionar um treino</Text>
        </View>
      )}

      {/* Botão flutuante para adicionar treino */}
      <TouchableOpacity 
        style={styles.botaoAdicionar}
        onPress={() => abrirModal()}
      >
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      {/* Modal para adicionar/editar treino */}
      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.centrarModal}>
          <View style={styles.conteudoModal}>
            <View style={styles.cabecalhoModal}>
              <Text style={styles.tituloModal}>
                {treinoAtual ? 'Editar Treino' : 'Novo Treino'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisivel(false)}>
                <Ionicons name="close" size={24} color={temaEscuro.cores.texto} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nome do treino"
              placeholderTextColor={temaEscuro.cores.textoSecundario}
              value={nome}
              onChangeText={setNome}
            />

            <TextInput
              style={[styles.input, styles.inputMultilinha]}
              placeholder="Descrição (exercícios, séries, etc.)"
              placeholderTextColor={temaEscuro.cores.textoSecundario}
              value={descricao}
              onChangeText={setDescricao}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Text style={styles.labelInput}>Dia da semana:</Text>
            {renderizarSeletorDia()}

            <TextInput
              style={styles.input}
              placeholder="Horário (ex: 18:00)"
              placeholderTextColor={temaEscuro.cores.textoSecundario}
              value={horario}
              onChangeText={setHorario}
            />

            <TouchableOpacity 
              style={[
                styles.botaoSalvar,
                (!nome || !diaSemana) && styles.botaoDesabilitado
              ]}
              onPress={salvarTreino}
              disabled={!nome || !diaSemana}
            >
              <Text style={styles.textoBotaoSalvar}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: temaEscuro.cores.fundo,
  },
  lista: {
    padding: 16,
  },
  cartaoTreino: {
    flexDirection: 'row',
    backgroundColor: temaEscuro.cores.cartao,
    borderRadius: temaEscuro.bordas.normal,
    marginBottom: 12,
    padding: 16,
    alignItems: 'center',
  },
  botaoConcluido: {
    marginRight: 12,
  },
  conteudoTreino: {
    flex: 1,
  },
  nomeTreino: {
    fontSize: temaEscuro.tamanhos.medio,
    fontWeight: 'bold',
    color: temaEscuro.cores.texto,
    marginBottom: 4,
  },
  textoRiscado: {
    textDecorationLine: 'line-through',
    color: temaEscuro.cores.textoSecundario,
  },
  descricaoTreino: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.textoSecundario,
    marginBottom: 8,
  },
  infoTreino: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  diaHorario: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.textoSecundario,
  },
  botaoExcluir: {
    marginLeft: 12,
  },
  semTreinos: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  textoSemTreinos: {
    fontSize: temaEscuro.tamanhos.grande,
    color: temaEscuro.cores.textoSecundario,
    marginTop: 16,
    textAlign: 'center',
  },
  subtextoSemTreinos: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.textoSecundario,
    marginTop: 8,
    textAlign: 'center',
  },
  botaoAdicionar: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: temaEscuro.cores.destaque,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  centrarModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: temaEscuro.cores.overlay,
  },
  conteudoModal: {
    width: '90%',
    backgroundColor: temaEscuro.cores.secundaria,
    borderRadius: temaEscuro.bordas.normal,
    padding: 20,
    maxHeight: '80%',
  },
  cabecalhoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  tituloModal: {
    fontSize: temaEscuro.tamanhos.grande,
    fontWeight: 'bold',
    color: temaEscuro.cores.texto,
  },
  input: {
    backgroundColor: temaEscuro.cores.terciaria,
    borderRadius: temaEscuro.bordas.pequeno,
    padding: 12,
    marginBottom: 16,
    color: temaEscuro.cores.texto,
    fontSize: temaEscuro.tamanhos.normal,
  },
  inputMultilinha: {
    minHeight: 100,
  },
  labelInput: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.texto,
    marginBottom: 8,
  },
  seletorDiasContainer: {
    paddingBottom: 8,
    marginBottom: 16,
  },
  botaoDia: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: temaEscuro.bordas.pequeno,
    backgroundColor: temaEscuro.cores.terciaria,
    marginRight: 8,
  },
  botaoDiaSelecionado: {
    backgroundColor: temaEscuro.cores.destaque,
  },
  textoDia: {
    color: temaEscuro.cores.textoSecundario,
    fontSize: temaEscuro.tamanhos.normal,
  },
  textoDiaSelecionado: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  botaoSalvar: {
    backgroundColor: temaEscuro.cores.destaque,
    borderRadius: temaEscuro.bordas.pequeno,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  botaoDesabilitado: {
    backgroundColor: temaEscuro.cores.textoSecundario,
    opacity: 0.5,
  },
  textoBotaoSalvar: {
    color: '#FFF',
    fontSize: temaEscuro.tamanhos.medio,
    fontWeight: 'bold',
  },
});

export default TelaTreinos;