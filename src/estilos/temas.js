// Tema escuro para o aplicativo
export const temaEscuro = {
  cores: {
    primaria: '#121212',
    secundaria: '#1E1E1E',
    terciaria: '#2C2C2C',
    texto: '#FFFFFF',
    textoSecundario: '#B3B3B3',
    destaque: '#6200EE',
    destaqueSecundario: '#03DAC6',
    borda: '#333333',
    erro: '#CF6679',
    sucesso: '#4CAF50',
    aviso: '#FFEB3B',
    info: '#2196F3',
    fundo: '#121212',
    cartao: '#1E1E1E',
    sombra: 'rgba(0, 0, 0, 0.5)',
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
  fontes: {
    regular: 'Roboto-Regular',
    medio: 'Roboto-Medium',
    negrito: 'Roboto-Bold',
    leve: 'Roboto-Light',
  },
  tamanhos: {
    pequeno: 12,
    normal: 14,
    medio: 16,
    grande: 18,
    extraGrande: 24,
    titulo: 32,
  },
  espacamento: {
    pequeno: 8,
    normal: 16,
    medio: 24,
    grande: 32,
    extraGrande: 48,
  },
  bordas: {
    pequeno: 4,
    normal: 8,
    medio: 12,
    grande: 16,
    circular: 50,
  },
};

// Função para aplicar o tema aos componentes
export const aplicarTema = (componente, tema = temaEscuro) => {
  return {
    ...componente,
    ...tema,
  };
};