import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { aguaDB } from '../banco/bancoDados';
import { temaEscuro } from '../estilos/temas';

const TelaAgua = () => {
  const [consumoTotal, setConsumoTotal] = useState(0);
  const [metaAgua, setMetaAgua] = useState(2000); // ml
  const [modalVisivel, setModalVisivel] = useState(false);
  const [modalMetaVisivel, setModalMetaVisivel] = useState(false);
  const [quantidade, setQuantidade] = useState('');
  const [novaMeta, setNovaMeta] = useState('');
  const [dataAtual, setDataAtual] = useState(new Date().toISOString().split('T')[0]);
  const [registros, setRegistros] = useState([]);
  
  const quantidadesPredefinidas = [200, 300, 500, 750];

  // Carrega os dados ao iniciar a tela
  useEffect(() => {
    carregarDados();
  }, [dataAtual]);

  // Função para carregar os dados do banco
  const carregarDados = async () => {
    try {
      const meta = await aguaDB.obterMetaAgua();
      setMetaAgua(meta);
      
      const consumo = await aguaDB.obterConsumoDiario(dataAtual);
      setConsumoTotal(consumo);
      
      // Aqui poderia carregar os registros individuais se implementado no banco
    } catch (erro) {
      console.error('Erro ao carregar dados de água:', erro);
    }
  };

  // Função para adicionar consumo de água
  const adicionarConsumo = async (valor) => {
    try {
      await aguaDB.adicionarConsumo(valor);
      setModalVisivel(false);
      setQuantidade('');
      carregarDados();
    } catch (erro) {
      console.error('Erro ao adicionar consumo de água:', erro);
    }
  };

  // Função para atualizar a meta de água
  const atualizarMeta = async () => {
    try {
      const novoValor = parseInt(novaMeta);
      if (novoValor > 0) {
        await aguaDB.atualizarMetaAgua(novoValor);
        setMetaAgua(novoValor);
        setModalMetaVisivel(false);
        setNovaMeta('');
      }
    } catch (erro) {
      console.error('Erro ao atualizar meta de água:', erro);
    }
  };

  // Calcula a porcentagem de progresso
  const calcularProgresso = () => {
    return Math.min((consumoTotal / metaAgua) * 100, 100);
  };

  // Formata a data para exibição
  const formatarData = (dataString) => {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      day: '2-digit', 
      month: 'long' 
    });
  };

  // Função para mudar a data (anterior ou próxima)
  const mudarData = (dias) => {
    const novaData = new Date(dataAtual);
    novaData.setDate(novaData.getDate() + dias);
    setDataAtual(novaData.toISOString().split('T')[0]);
  };

  return (
    <View style={styles.container}>
      {/* Seletor de data */}
      <View style={styles.seletorData}>
        <TouchableOpacity onPress={() => mudarData(-1)}>
          <Ionicons name="chevron-back" size={24} color={temaEscuro.cores.texto} />
        </TouchableOpacity>
        <Text style={styles.textoData}>{formatarData(dataAtual)}</Text>
        <TouchableOpacity onPress={() => mudarData(1)}>
          <Ionicons name="chevron-forward" size={24} color={temaEscuro.cores.texto} />
        </TouchableOpacity>
      </View>

      {/* Cartão principal com progresso */}
      <View style={styles.cartaoPrincipal}>
        <View style={styles.cabecalhoCartao}>
          <Text style={styles.tituloCartao}>Meta de água diária</Text>
          <TouchableOpacity 
            style={styles.botaoEditarMeta}
            onPress={() => {
              setNovaMeta(metaAgua.toString());
              setModalMetaVisivel(true);
            }}
          >
            <Ionicons name="settings-outline" size={20} color={temaEscuro.cores.texto} />
            <Text style={styles.textoEditarMeta}>Editar meta</Text>
          </TouchableOpacity>
        </View>

        {/* Indicador de progresso circular */}
        <View style={styles.progressoContainer}>
          <View style={styles.progressoCircular}>
            <View style={[
              styles.progressoPreenchimento, 
              { height: `${calcularProgresso()}%` }
            ]} />
            <View style={styles.progressoConteudo}>
              <Ionicons name="water" size={32} color={temaEscuro.cores.destaqueSecundario} />
              <Text style={styles.textoConsumoAtual}>{consumoTotal} ml</Text>
              <Text style={styles.textoMeta}>de {metaAgua} ml</Text>
              <Text style={styles.textoPorcentagem}>{Math.round(calcularProgresso())}%</Text>
            </View>
          </View>
        </View>

        {/* Botão para adicionar consumo */}
        <TouchableOpacity 
          style={styles.botaoAdicionarConsumo}
          onPress={() => setModalVisivel(true)}
        >
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.textoBotaoAdicionar}>Registrar consumo</Text>
        </TouchableOpacity>
      </View>

      {/* Dicas de hidratação */}
      <View style={styles.cartaoDicas}>
        <Text style={styles.tituloDicas}>Dicas de hidratação</Text>
        <View style={styles.dica}>
          <Ionicons name="water-outline" size={20} color={temaEscuro.cores.destaqueSecundario} />
          <Text style={styles.textoDica}>Beba água regularmente ao longo do dia</Text>
        </View>
        <View style={styles.dica}>
          <Ionicons name="alarm-outline" size={20} color={temaEscuro.cores.destaqueSecundario} />
          <Text style={styles.textoDica}>Defina lembretes para beber água a cada hora</Text>
        </View>
        <View style={styles.dica}>
          <Ionicons name="fitness-outline" size={20} color={temaEscuro.cores.destaqueSecundario} />
          <Text style={styles.textoDica}>Aumente o consumo durante exercícios físicos</Text>
        </View>
        <View style={styles.dica}>
          <Ionicons name="sunny-outline" size={20} color={temaEscuro.cores.destaqueSecundario} />
          <Text style={styles.textoDica}>Em dias quentes, beba mais água para compensar a transpiração</Text>
        </View>
      </View>

      {/* Modal para adicionar consumo */}
      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.centrarModal}>
          <View style={styles.conteudoModal}>
            <View style={styles.cabecalhoModal}>
              <Text style={styles.tituloModal}>Registrar consumo</Text>
              <TouchableOpacity onPress={() => setModalVisivel(false)}>
                <Ionicons name="close" size={24} color={temaEscuro.cores.texto} />
              </TouchableOpacity>
            </View>

            <Text style={styles.labelInput}>Quantidade (ml):</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 300"
              placeholderTextColor={temaEscuro.cores.textoSecundario}
              value={quantidade}
              onChangeText={setQuantidade}
              keyboardType="numeric"
            />

            <Text style={styles.labelInput}>Quantidades comuns:</Text>
            <View style={styles.botoesQuantidade}>
              {quantidadesPredefinidas.map((valor) => (
                <TouchableOpacity
                  key={valor}
                  style={styles.botaoQuantidade}
                  onPress={() => adicionarConsumo(valor)}
                >
                  <Text style={styles.textoQuantidade}>{valor} ml</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[
                styles.botaoSalvar,
                !quantidade && styles.botaoDesabilitado
              ]}
              onPress={() => adicionarConsumo(parseInt(quantidade))}
              disabled={!quantidade}
            >
              <Text style={styles.textoBotaoSalvar}>Registrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal para editar meta */}
      <Modal
        visible={modalMetaVisivel}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalMetaVisivel(false)}
      >
        <View style={styles.centrarModal}>
          <View style={styles.conteudoModal}>
            <View style={styles.cabecalhoModal}>
              <Text style={styles.tituloModal}>Definir meta diária</Text>
              <TouchableOpacity onPress={() => setModalMetaVisivel(false)}>
                <Ionicons name="close" size={24} color={temaEscuro.cores.texto} />
              </TouchableOpacity>
            </View>

            <Text style={styles.labelInput}>Meta de água (ml):</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 2000"
              placeholderTextColor={temaEscuro.cores.textoSecundario}
              value={novaMeta}
              onChangeText={setNovaMeta}
              keyboardType="numeric"
            />

            <Text style={styles.textoInfoMeta}>
              A recomendação média é de 2000ml a 3000ml por dia, dependendo do seu peso, atividade física e clima.
            </Text>

            <TouchableOpacity 
              style={[
                styles.botaoSalvar,
                !novaMeta && styles.botaoDesabilitado
              ]}
              onPress={atualizarMeta}
              disabled={!novaMeta}
            >
              <Text style={styles.textoBotaoSalvar}>Salvar meta</Text>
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
  seletorData: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: temaEscuro.cores.secundaria,
  },
  textoData: {
    fontSize: temaEscuro.tamanhos.medio,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  cartaoPrincipal: {
    backgroundColor: temaEscuro.cores.cartao,
    margin: 16,
    borderRadius: temaEscuro.bordas.normal,
    padding: 20,
    alignItems: 'center',
  },
  cabecalhoCartao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  tituloCartao: {
    fontSize: temaEscuro.tamanhos.grande,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
  },
  botaoEditarMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textoEditarMeta: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.texto,
    marginLeft: 4,
  },
  progressoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  progressoCircular: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: temaEscuro.cores.terciaria,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  progressoPreenchimento: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: temaEscuro.cores.destaqueSecundario,
    opacity: 0.7,
  },
  progressoConteudo: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  textoConsumoAtual: {
    fontSize: temaEscuro.tamanhos.grande,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
    marginTop: 8,
  },
  textoMeta: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.textoSecundario,
  },
  textoPorcentagem: {
    fontSize: temaEscuro.tamanhos.medio,
    color: temaEscuro.cores.destaqueSecundario,
    fontWeight: 'bold',
    marginTop: 8,
  },
  botaoAdicionarConsumo: {
    flexDirection: 'row',
    backgroundColor: temaEscuro.cores.destaqueSecundario,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: temaEscuro.bordas.pequeno,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBotaoAdicionar: {
    color: '#000',
    fontSize: temaEscuro.tamanhos.normal,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cartaoDicas: {
    backgroundColor: temaEscuro.cores.cartao,
    margin: 16,
    borderRadius: temaEscuro.bordas.normal,
    padding: 16,
  },
  tituloDicas: {
    fontSize: temaEscuro.tamanhos.medio,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  dica: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  textoDica: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.textoSecundario,
    marginLeft: 8,
    flex: 1,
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
  labelInput: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.texto,
    marginBottom: 8,
  },
  input: {
    backgroundColor: temaEscuro.cores.terciaria,
    borderRadius: temaEscuro.bordas.pequeno,
    padding: 12,
    marginBottom: 16,
    color: temaEscuro.cores.texto,
    fontSize: temaEscuro.tamanhos.normal,
  },
  botoesQuantidade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  botaoQuantidade: {
    backgroundColor: temaEscuro.cores.terciaria,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: temaEscuro.bordas.pequeno,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  textoQuantidade: {
    color: temaEscuro.cores.texto,
    fontSize: temaEscuro.tamanhos.normal,
  },
  textoInfoMeta: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.textoSecundario,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  botaoSalvar: {
    backgroundColor: temaEscuro.cores.destaque,
    borderRadius: temaEscuro.bordas.pequeno,
    padding: 14,
    alignItems: 'center',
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

export default TelaAgua;