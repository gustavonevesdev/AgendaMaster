import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { alimentacaoDB } from '../banco/bancoDados';
import { temaEscuro } from '../estilos/temas';

const TelaAlimentacao = () => {
  const [refeicoes, setRefeicoes] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [dataAtual, setDataAtual] = useState(new Date().toISOString().split('T')[0]);
  const [refeicaoAtual, setRefeicaoAtual] = useState(null);
  const [tipoRefeicao, setTipoRefeicao] = useState('');
  const [descricao, setDescricao] = useState('');
  const [horario, setHorario] = useState('');
  const [calorias, setCalorias] = useState('');
  const [proteinas, setProteinas] = useState('');
  const [carboidratos, setCarboidratos] = useState('');
  const [gorduras, setGorduras] = useState('');
  
  const tiposRefeicao = ['Café da manhã', 'Lanche', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];

  // Carrega as refeições ao iniciar a tela ou quando a data muda
  useEffect(() => {
    carregarRefeicoes();
  }, [dataAtual]);

  // Função para carregar as refeições do banco de dados
  const carregarRefeicoes = async () => {
    try {
      const refeicoesCarregadas = await alimentacaoDB.obterRefeicoes(dataAtual);
      setRefeicoes(refeicoesCarregadas);
    } catch (erro) {
      console.error('Erro ao carregar refeições:', erro);
    }
  };

  // Função para mudar a data (anterior ou próxima)
  const mudarData = (dias) => {
    const novaData = new Date(dataAtual);
    novaData.setDate(novaData.getDate() + dias);
    setDataAtual(novaData.toISOString().split('T')[0]);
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

  // Função para abrir o modal de adicionar/editar refeição
  const abrirModal = (refeicao = null) => {
    if (refeicao) {
      setRefeicaoAtual(refeicao);
      setTipoRefeicao(refeicao.refeicao);
      setDescricao(refeicao.descricao || '');
      setHorario(refeicao.horario);
      setCalorias(refeicao.calorias ? refeicao.calorias.toString() : '');
      setProteinas(refeicao.proteinas ? refeicao.proteinas.toString() : '');
      setCarboidratos(refeicao.carboidratos ? refeicao.carboidratos.toString() : '');
      setGorduras(refeicao.gorduras ? refeicao.gorduras.toString() : '');
    } else {
      setRefeicaoAtual(null);
      setTipoRefeicao('');
      setDescricao('');
      setHorario('');
      setCalorias('');
      setProteinas('');
      setCarboidratos('');
      setGorduras('');
    }
    setModalVisivel(true);
  };

  // Função para salvar uma refeição
  const salvarRefeicao = async () => {
    try {
      const refeicaoObj = {
        refeicao: tipoRefeicao,
        descricao,
        horario,
        calorias: calorias ? parseInt(calorias) : 0,
        proteinas: proteinas ? parseFloat(proteinas) : 0,
        carboidratos: carboidratos ? parseFloat(carboidratos) : 0,
        gorduras: gorduras ? parseFloat(gorduras) : 0,
        data: dataAtual
      };

      if (refeicaoAtual) {
        // Atualizar refeição existente (não implementado no banco ainda)
        // Aqui você pode adicionar a lógica para atualizar
      } else {
        // Adiciona nova refeição
        await alimentacaoDB.adicionarRefeicao(refeicaoObj);
      }
      
      setModalVisivel(false);
      carregarRefeicoes();
    } catch (erro) {
      console.error('Erro ao salvar refeição:', erro);
    }
  };

  // Renderiza um item da lista de refeições
  const renderizarItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.cartaoRefeicao}
      onPress={() => abrirModal(item)}
    >
      <View style={styles.cabecalhoRefeicao}>
        <View style={styles.infoRefeicao}>
          <Text style={styles.tipoRefeicao}>{item.refeicao}</Text>
          <Text style={styles.horarioRefeicao}>{item.horario}</Text>
        </View>
        <Text style={styles.caloriasRefeicao}>{item.calorias} kcal</Text>
      </View>
      
      {item.descricao ? (
        <Text style={styles.descricaoRefeicao}>{item.descricao}</Text>
      ) : null}
      
      <View style={styles.macrosContainer}>
        <View style={styles.macroItem}>
          <Text style={styles.macroValor}>{item.proteinas}g</Text>
          <Text style={styles.macroTitulo}>Proteínas</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroValor}>{item.carboidratos}g</Text>
          <Text style={styles.macroTitulo}>Carboidratos</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroValor}>{item.gorduras}g</Text>
          <Text style={styles.macroTitulo}>Gorduras</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Calcula o total de calorias e macronutrientes do dia
  const calcularTotais = () => {
    return refeicoes.reduce((totais, refeicao) => {
      return {
        calorias: totais.calorias + (refeicao.calorias || 0),
        proteinas: totais.proteinas + (refeicao.proteinas || 0),
        carboidratos: totais.carboidratos + (refeicao.carboidratos || 0),
        gorduras: totais.gorduras + (refeicao.gorduras || 0)
      };
    }, { calorias: 0, proteinas: 0, carboidratos: 0, gorduras: 0 });
  };

  const totais = calcularTotais();

  // Renderiza o seletor de tipo de refeição
  const renderizarSeletorRefeicao = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.seletorRefeicaoContainer}
    >
      {tiposRefeicao.map((tipo) => (
        <TouchableOpacity
          key={tipo}
          style={[
            styles.botaoRefeicao,
            tipoRefeicao === tipo && styles.botaoRefeicaoSelecionado
          ]}
          onPress={() => setTipoRefeicao(tipo)}
        >
          <Text style={[
            styles.textoRefeicao,
            tipoRefeicao === tipo && styles.textoRefeicaoSelecionado
          ]}>
            {tipo}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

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

      {/* Resumo do dia */}
      <View style={styles.resumoDia}>
        <Text style={styles.tituloResumo}>Resumo do dia</Text>
        <View style={styles.macrosContainer}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValorResumo}>{totais.calorias}</Text>
            <Text style={styles.macroTitulo}>Calorias</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValorResumo}>{totais.proteinas.toFixed(1)}g</Text>
            <Text style={styles.macroTitulo}>Proteínas</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValorResumo}>{totais.carboidratos.toFixed(1)}g</Text>
            <Text style={styles.macroTitulo}>Carboidratos</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValorResumo}>{totais.gorduras.toFixed(1)}g</Text>
            <Text style={styles.macroTitulo}>Gorduras</Text>
          </View>
        </View>
      </View>

      {/* Lista de refeições */}
      {refeicoes.length > 0 ? (
        <FlatList
          data={refeicoes}
          renderItem={renderizarItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.lista}
        />
      ) : (
        <View style={styles.semRefeicoes}>
          <Ionicons name="restaurant-outline" size={64} color={temaEscuro.cores.textoSecundario} />
          <Text style={styles.textoSemRefeicoes}>Nenhuma refeição registrada</Text>
          <Text style={styles.subtextoSemRefeicoes}>Toque no botão + para adicionar uma refeição</Text>
        </View>
      )}

      {/* Botão flutuante para adicionar refeição */}
      <TouchableOpacity 
        style={styles.botaoAdicionar}
        onPress={() => abrirModal()}
      >
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      {/* Modal para adicionar/editar refeição */}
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
                {refeicaoAtual ? 'Editar Refeição' : 'Nova Refeição'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisivel(false)}>
                <Ionicons name="close" size={24} color={temaEscuro.cores.texto} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <Text style={styles.labelInput}>Tipo de refeição:</Text>
              {renderizarSeletorRefeicao()}

              <TextInput
                style={styles.input}
                placeholder="Horário (ex: 12:30)"
                placeholderTextColor={temaEscuro.cores.textoSecundario}
                value={horario}
                onChangeText={setHorario}
              />

              <TextInput
                style={[styles.input, styles.inputMultilinha]}
                placeholder="Descrição (alimentos consumidos)"
                placeholderTextColor={temaEscuro.cores.textoSecundario}
                value={descricao}
                onChangeText={setDescricao}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <View style={styles.grupoInputs}>
                <View style={styles.inputMetade}>
                  <Text style={styles.labelInput}>Calorias (kcal):</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={temaEscuro.cores.textoSecundario}
                    value={calorias}
                    onChangeText={setCalorias}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.labelInput}>Macronutrientes (g):</Text>
              <View style={styles.grupoInputs}>
                <View style={styles.inputTerco}>
                  <Text style={styles.labelInputPequeno}>Proteínas</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={temaEscuro.cores.textoSecundario}
                    value={proteinas}
                    onChangeText={setProteinas}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputTerco}>
                  <Text style={styles.labelInputPequeno}>Carboidratos</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={temaEscuro.cores.textoSecundario}
                    value={carboidratos}
                    onChangeText={setCarboidratos}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputTerco}>
                  <Text style={styles.labelInputPequeno}>Gorduras</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={temaEscuro.cores.textoSecundario}
                    value={gorduras}
                    onChangeText={setGorduras}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <TouchableOpacity 
                style={[
                  styles.botaoSalvar,
                  (!tipoRefeicao || !horario) && styles.botaoDesabilitado
                ]}
                onPress={salvarRefeicao}
                disabled={!tipoRefeicao || !horario}
              >
                <Text style={styles.textoBotaoSalvar}>Salvar</Text>
              </TouchableOpacity>
            </ScrollView>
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
  resumoDia: {
    backgroundColor: temaEscuro.cores.cartao,
    margin: 16,
    borderRadius: temaEscuro.bordas.normal,
    padding: 16,
  },
  tituloResumo: {
    fontSize: temaEscuro.tamanhos.medio,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroItem: {
    alignItems: 'center',
  },
  macroValor: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.texto,
    fontWeight: 'bold',
  },
  macroValorResumo: {
    fontSize: temaEscuro.tamanhos.grande,
    color: temaEscuro.cores.destaque,
    fontWeight: 'bold',
  },
  macroTitulo: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.textoSecundario,
  },
  lista: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  cartaoRefeicao: {
    backgroundColor: temaEscuro.cores.cartao,
    borderRadius: temaEscuro.bordas.normal,
    marginBottom: 12,
    padding: 16,
  },
  cabecalhoRefeicao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoRefeicao: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipoRefeicao: {
    fontSize: temaEscuro.tamanhos.medio,
    fontWeight: 'bold',
    color: temaEscuro.cores.texto,
  },
  horarioRefeicao: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.textoSecundario,
    marginLeft: 8,
  },
  caloriasRefeicao: {
    fontSize: temaEscuro.tamanhos.medio,
    fontWeight: 'bold',
    color: temaEscuro.cores.destaque,
  },
  descricaoRefeicao: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.textoSecundario,
    marginBottom: 12,
  },
  semRefeicoes: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  textoSemRefeicoes: {
    fontSize: temaEscuro.tamanhos.grande,
    color: temaEscuro.cores.textoSecundario,
    marginTop: 16,
    textAlign: 'center',
  },
  subtextoSemRefeicoes: {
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
    minHeight: 80,
  },
  labelInput: {
    fontSize: temaEscuro.tamanhos.normal,
    color: temaEscuro.cores.texto,
    marginBottom: 8,
  },
  labelInputPequeno: {
    fontSize: temaEscuro.tamanhos.pequeno,
    color: temaEscuro.cores.texto,
    marginBottom: 4,
  },
  grupoInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  inputMetade: {
    width: '48%',
  },
  inputTerco: {
    width: '31%',
  },
  seletorRefeicaoContainer: {
    paddingBottom: 8,
    marginBottom: 16,
  },
  botaoRefeicao: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: temaEscuro.bordas.pequeno,
    backgroundColor: temaEscuro.cores.terciaria,
    marginRight: 8,
  },
  botaoRefeicaoSelecionado: {
    backgroundColor: temaEscuro.cores.destaque,
  },
  textoRefeicao: {
    color: temaEscuro.cores.textoSecundario,
    fontSize: temaEscuro.tamanhos.normal,
  },
  textoRefeicaoSelecionado: {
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

export default TelaAlimentacao;